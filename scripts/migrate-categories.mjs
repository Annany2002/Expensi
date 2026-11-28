// One-time move from per-month category copies to one shared list per user.
//
//   npm run migrate:categories -- --user someone@example.com
//   npm run migrate:categories -- --all --apply
//
// Without --apply it only prints what it would change. With --apply it first writes a backup
// to migration-backups/, then points entries at the kept category before deleting any copy,
// so a run that stops half-way can simply be run again.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { planMerge } from '../lib/categories.ts';

const mongoose = createRequire(import.meta.url)('mongoose');
const args = process.argv.slice(2);
const apply = args.includes('--apply');
const all = args.includes('--all');
const email = args.includes('--user') ? args[args.indexOf('--user') + 1] : null;
if (!all === !email) {
  console.error('Pass either --user <email> or --all (add --apply to make changes).');
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;
const users = db.collection('users');
const categories = db.collection('categories');
const expenses = db.collection('expenses');

const targets = all
  ? await users.find({}, { projection: { email: 1 } }).toArray()
  : await users.find({ email: email.toLowerCase().trim() }, { projection: { email: 1 } }).toArray();
if (targets.length === 0) throw new Error('No matching user');

const orphans = async (userIds) => {
  const ids = new Set(
    (await categories.find({ userId: { $in: userIds } }, { projection: { _id: 1 } }).toArray()).map(
      (c) => c._id.toString(),
    ),
  );
  const list = await expenses
    .find({ userId: { $in: userIds } }, { projection: { categoryId: 1 } })
    .toArray();
  return list.filter((e) => !ids.has(e.categoryId.toString())).length;
};

const userIds = targets.map((u) => u._id);
const work = [];
for (const user of targets) {
  const docs = await categories.find({ userId: user._id }).toArray();
  const plan = planMerge(
    docs.map((c) => ({
      id: c._id.toString(),
      name: c.name,
      month: c.startMonth ?? c.month ?? '0000-00',
      limit: c.limit ?? 0,
      color: c.color ?? '#ffffff',
      createdAt: c.createdAt ?? new Date(0),
    })),
  );
  const byId = new Map(docs.map((d) => [d._id.toString(), d]));
  for (const p of plan) {
    const kept = byId.get(p.keep);
    const changed =
      p.drop.length > 0 ||
      kept.startMonth !== p.set.startMonth ||
      kept.month !== undefined ||
      kept.name !== p.set.name ||
      kept.limit !== p.set.limit ||
      kept.color !== p.set.color;
    if (changed)
      work.push({ userId: user._id, docs: [kept, ...p.drop.map((id) => byId.get(id))], ...p });
  }
}

const entriesToMove = await expenses.countDocuments({
  userId: { $in: userIds },
  categoryId: { $in: work.flatMap((w) => w.drop.map((id) => new mongoose.Types.ObjectId(id))) },
});
console.log(`users: ${targets.length}`);
console.log(`categories to update: ${work.length}`);
console.log(`copies to remove: ${work.reduce((n, w) => n + w.drop.length, 0)}`);
console.log(`entries to re-point: ${entriesToMove}`);
console.log(`entries pointing at no category, before: ${await orphans(userIds)}`);

if (!apply || work.length === 0) {
  console.log(
    apply ? 'Nothing to change.' : 'Dry run: nothing changed. Add --apply to make these changes.',
  );
  await mongoose.disconnect();
  process.exit(0);
}

mkdirSync('migration-backups', { recursive: true });
const backupFile = `migration-backups/categories-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
writeFileSync(
  backupFile,
  JSON.stringify(
    {
      categories: work.flatMap((w) => w.docs),
      entryLinks: await expenses
        .find(
          {
            userId: { $in: userIds },
            categoryId: { $in: work.flatMap((w) => w.docs.map((d) => d._id)) },
          },
          { projection: { categoryId: 1 } },
        )
        .toArray(),
    },
    null,
    2,
  ),
);
console.log(`backup written: ${backupFile}`);

let moved = 0;
let removed = 0;
for (const w of work) {
  const keep = new mongoose.Types.ObjectId(w.keep);
  const drop = w.drop.map((id) => new mongoose.Types.ObjectId(id));
  if (drop.length) {
    moved += (
      await expenses.updateMany(
        { userId: w.userId, categoryId: { $in: drop } },
        { $set: { categoryId: keep } },
      )
    ).modifiedCount;
  }
  await categories.updateOne({ _id: keep }, { $set: w.set, $unset: { month: '' } });
  if (drop.length) removed += (await categories.deleteMany({ _id: { $in: drop } })).deletedCount;
}
console.log(`entries re-pointed: ${moved}`);
console.log(`copies removed: ${removed}`);
console.log(`entries pointing at no category, after: ${await orphans(userIds)}`);
await mongoose.disconnect();
