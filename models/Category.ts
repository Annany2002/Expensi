import mongoose, { Schema, Model, Document, Types } from 'mongoose';

export interface ICategory extends Document {
  userId: Types.ObjectId;
  name: string;
  month?: string; // "YYYY-MM": the month this copy belonged to before categories were shared
  startMonth?: string; // "YYYY-MM": first month the category shows in
  endMonth?: string; // "YYYY-MM": last month it shows in, set when it is deleted from a later month
  limit?: number;
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
    },
    month: {
      type: String,
    },
    startMonth: {
      type: String,
    },
    endMonth: {
      type: String,
    },
    limit: {
      type: Number,
      default: 0,
      min: 0,
    },
    color: {
      type: String,
      default: '#ffffff',
    },
  },
  {
    timestamps: true,
  },
);

CategorySchema.index({ userId: 1, name: 1 });

const Category: Model<ICategory> =
  mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema);

export default Category;
