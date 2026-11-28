import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Category from '@/models/Category';
import Expense from '@/models/Expense';
import RecurringRun from '@/models/RecurringRun';
import { getAuthUser } from '@/lib/auth';
import { currentMonth, shiftMonth } from '@/lib/month';
import { planRecurringCopies } from '@/lib/recurring';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Copies last month's recurring bills into the current month, once per month. */
export async function POST(req: NextRequest) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { month } = await req.json();
    // The visitor's date can be a day off the server's, so either side of today is accepted.
    const now = Date.now();
    const allowed = [now - DAY_MS, now, now + DAY_MS].map((t) => currentMonth(new Date(t)));
    if (typeof month !== 'string' || !allowed.includes(month)) {
      return NextResponse.json({ error: 'Only the current month can be filled' }, { status: 400 });
    }

    await connectToDatabase();
    try {
      await RecurringRun.create({ userId: auth.userId, month });
    } catch (err) {
      if ((err as { code?: number }).code === 11000) {
        return NextResponse.json({ created: 0 });
      }
      throw err;
    }

    const lastMonth = shiftMonth(month, -1);
    const [categories, entries] = await Promise.all([
      Category.find({ userId: auth.userId }).select('_id name').lean(),
      Expense.find({ userId: auth.userId, month: { $in: [lastMonth, month] } }).lean(),
    ]);
    const nameById = new Map(categories.map((c) => [c._id.toString(), c.name]));
    const toSource = (e: (typeof entries)[number]) => ({
      categoryId: e.categoryId.toString(),
      categoryName: nameById.get(e.categoryId.toString()) ?? '',
      amount: e.amount,
      date: e.date,
      description: e.description,
      paymentMethod: e.paymentMethod,
      isRecurring: e.isRecurring,
      isEmi: e.isEmi,
    });

    const copies = planRecurringCopies(
      entries.filter((e) => e.month === lastMonth).map(toSource),
      entries.filter((e) => e.month === month).map(toSource),
      month,
    );
    if (copies.length > 0) {
      await Expense.insertMany(
        copies.map((c) => ({
          ...c,
          userId: auth.userId,
          month,
          isEmi: false,
          isRecurring: true,
        })),
      );
    }

    return NextResponse.json({ created: copies.length });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to copy recurring bills';
    console.error('Error copying recurring bills:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
