import mongoose, { Schema, Model, Document, Types } from 'mongoose';

/** Marks a month whose recurring bills were already copied, so a deleted copy stays deleted. */
export interface IRecurringRun extends Document {
  userId: Types.ObjectId;
  month: string; // "YYYY-MM"
  createdAt: Date;
}

const RecurringRunSchema = new Schema<IRecurringRun>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    month: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

RecurringRunSchema.index({ userId: 1, month: 1 }, { unique: true });

const RecurringRun: Model<IRecurringRun> =
  mongoose.models.RecurringRun || mongoose.model<IRecurringRun>('RecurringRun', RecurringRunSchema);

export default RecurringRun;
