import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Category from '@/models/Category';
import Expense from '@/models/Expense';
import { getAuthUser } from '@/lib/auth';
import { visibleIn } from '@/lib/categories';
import { findNameClash } from '@/lib/categoryNames';
import { currentMonth } from '@/lib/month';

const startOf = (cat: { startMonth?: string; month?: string }) =>
  cat.startMonth ?? cat.month ?? '0000-00';

export async function GET(req: NextRequest) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const month = req.nextUrl.searchParams.get('month'); // e.g. "2026-08"

    const categories = await Category.find({ userId: auth.userId }).sort({ createdAt: 1 }).lean();

    const spentById: Record<string, number> = {};
    if (month) {
      const expenses = await Expense.find({ userId: auth.userId, month }).lean();
      for (const exp of expenses) {
        const id = exp.categoryId.toString();
        spentById[id] = (spentById[id] || 0) + exp.amount;
      }
    }

    const formattedCategories = categories
      .map((cat) => ({
        id: cat._id.toString(),
        name: cat.name,
        startMonth: startOf(cat),
        endMonth: cat.endMonth,
        limit: cat.limit || 0,
        color: cat.color || '#ffffff',
        spent: spentById[cat._id.toString()] || 0,
      }))
      .filter((cat) => !month || visibleIn(month, cat.startMonth, cat.spent, cat.endMonth));

    return NextResponse.json({ categories: formattedCategories });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch categories';
    console.error('Error fetching categories:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const { name, limit, color, month } = await req.json();

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Valid category name is required' }, { status: 400 });
    }
    const startMonth =
      typeof month === 'string' && /^\d{4}-\d{2}$/.test(month) ? month : currentMonth();

    const clash = await findNameClash(auth.userId, name);
    if (clash?.endMonth && clash.endMonth < startMonth) {
      // It was deleted from an earlier month, so bring it back instead of refusing the name.
      const revived = await Category.findByIdAndUpdate(
        clash._id,
        {
          name: name.trim(),
          limit: typeof limit === 'number' ? limit : Number(limit) || 0,
          color: color || '#ffffff',
          $unset: { endMonth: 1 },
        },
        { new: true },
      ).lean();
      if (revived) {
        return NextResponse.json(
          {
            category: {
              id: revived._id.toString(),
              name: revived.name,
              startMonth: startOf(revived),
              limit: revived.limit || 0,
              color: revived.color,
              spent: 0,
            },
          },
          { status: 201 },
        );
      }
    }
    if (clash) {
      return NextResponse.json(
        { error: `You already have a category called ${name.trim()}` },
        { status: 409 },
      );
    }

    const newCategory = await Category.create({
      userId: auth.userId,
      name: name.trim(),
      startMonth,
      limit: typeof limit === 'number' ? limit : Number(limit) || 0,
      color: color || '#ffffff',
    });

    return NextResponse.json(
      {
        category: {
          id: newCategory._id.toString(),
          name: newCategory.name,
          startMonth,
          limit: newCategory.limit,
          color: newCategory.color,
          spent: 0,
        },
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create category';
    console.error('Error creating category:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
