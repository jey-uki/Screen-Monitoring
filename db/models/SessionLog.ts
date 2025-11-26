import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ISessionLog extends Document {
  sessionId: Types.ObjectId;
  studentId?: Types.ObjectId;
  action: string;
  metadata?: Record<string, any>;
  timestamp: Date;
}

const SessionLogSchema = new Schema<ISessionLog>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    action: {
      type: String,
      required: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

// Create indexes
SessionLogSchema.index({ sessionId: 1 });
SessionLogSchema.index({ timestamp: -1 });
SessionLogSchema.index({ action: 1 });

export const SessionLog: Model<ISessionLog> =
  mongoose.models.SessionLog ||
  mongoose.model<ISessionLog>('SessionLog', SessionLogSchema);

