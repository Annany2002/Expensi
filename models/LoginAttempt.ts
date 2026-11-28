import mongoose, { Schema, Model, Document } from 'mongoose';

export interface ILoginAttempt extends Document {
  key: string; // "email:<address>" or "ip:<address>"
  count: number;
  windowStart: Date;
  expiresAt: Date;
}

const LoginAttemptSchema = new Schema<ILoginAttempt>({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  windowStart: { type: Date, required: true },
  expiresAt: { type: Date, required: true },
});

// MongoDB deletes each record once expiresAt passes (checked about once a minute).
LoginAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const LoginAttempt: Model<ILoginAttempt> =
  mongoose.models.LoginAttempt || mongoose.model<ILoginAttempt>('LoginAttempt', LoginAttemptSchema);

export default LoginAttempt;
