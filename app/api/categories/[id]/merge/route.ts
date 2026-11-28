import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Category from '@/models/Category';
import Expense from '@/models/Expense';
import { getAuthUser } from '@/lib/auth';

/** Moves every entry, in every month, from this category into the target, then deletes it. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getAuthUser(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const { id } = await params;
    const { targetId } = await req.json();
    if (!targetId || targetId === id) {
      return NextResponse.json({ error: 'Choose a different category' }, { status: 400 });
    }

    const [source, target] = await Promise.all([
      Category.findOne({ _id: id, userId: auth.userId }),
      Category.findOne({ _id: targetId, userId: auth.userId }),
    ]);
    if (!source || !target) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    const { modifiedCount } = await Expense.updateMany(
      { userId: auth.userId, categoryId: source._id },
      { $set: { categoryId: target._id } },
    );
    await Category.deleteOne({ _id: source._id, userId: auth.userId });

    return NextResponse.json({ success: true, movedEntries: modifiedCount });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to merge categories';
    console.error('Error merging categories:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
