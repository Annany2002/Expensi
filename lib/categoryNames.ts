import Category from '@/models/Category';
import { nameKey } from '@/lib/categories';

/** Another category of this user with the same name, ignoring case and spaces. */
export async function findNameClash(userId: string, name: string, exceptId?: string) {
  const all = await Category.find({ userId }).select('_id name endMonth').lean();
  return all.find((c) => nameKey(c.name) === nameKey(name) && c._id.toString() !== exceptId);
}
