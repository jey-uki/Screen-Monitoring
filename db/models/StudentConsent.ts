import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IStudentConsent extends Document {
  sessionId: Types.ObjectId;
  studentId: Types.ObjectId;
  consented: boolean;
  consentedAt?: Date;
  revokedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const StudentConsentSchema = new Schema<IStudentConsent>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    consented: {
      type: Boolean,
      default: false,
      required: true,
    },
    consentedAt: {
      type: Date,
    },
    revokedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
StudentConsentSchema.index({ sessionId: 1, studentId: 1 }, { unique: true });
StudentConsentSchema.index({ sessionId: 1 });
StudentConsentSchema.index({ studentId: 1 });

export const StudentConsent: Model<IStudentConsent> =
  mongoose.models.StudentConsent ||
  mongoose.model<IStudentConsent>('StudentConsent', StudentConsentSchema);

