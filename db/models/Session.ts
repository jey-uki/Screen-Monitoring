import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ISession extends Document {
  lecturerId: Types.ObjectId;
  name: string;
  startTime: Date;
  endTime?: Date;
  status: 'active' | 'ended';
  createdAt: Date;
  updatedAt: Date;
}

const SessionSchema = new Schema<ISession>(
  {
    lecturerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    startTime: {
      type: Date,
      default: Date.now,
    },
    endTime: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['active', 'ended'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
SessionSchema.index({ lecturerId: 1 });
SessionSchema.index({ status: 1 });
SessionSchema.index({ createdAt: -1 });

export const Session: Model<ISession> =
  mongoose.models.Session || mongoose.model<ISession>('Session', SessionSchema);

