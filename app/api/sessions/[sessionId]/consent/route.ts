import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/db';
import { StudentConsent } from '@/db/models/StudentConsent';
import { SessionLog } from '@/db/models/SessionLog';

export async function POST(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { sessionId } = params;
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (userRole !== 'student') {
      return NextResponse.json(
        { error: 'Only students can give consent' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { consented } = body;

    if (typeof consented !== 'boolean') {
      return NextResponse.json(
        { error: 'Consented must be a boolean' },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if consent already exists
    const existingConsent = await StudentConsent.findOne({
      sessionId,
      studentId: userId,
    });

    if (existingConsent) {
      // Update existing consent
      existingConsent.consented = consented;
      if (consented) {
        existingConsent.consentedAt = new Date();
        existingConsent.revokedAt = undefined;
      } else {
        existingConsent.revokedAt = new Date();
        existingConsent.consentedAt = undefined;
      }
      await existingConsent.save();

      // Log consent action
      await SessionLog.create({
        sessionId,
        studentId: userId,
        action: consented ? 'consent_given' : 'consent_revoked',
        metadata: { previousConsent: existingConsent.consented },
      });

      return NextResponse.json({ consent: existingConsent.toObject() });
    } else {
      // Create new consent
      const newConsent = await StudentConsent.create({
        sessionId,
        studentId: userId,
        consented,
        consentedAt: consented ? new Date() : undefined,
      });

      // Log consent action
      await SessionLog.create({
        sessionId,
        studentId: userId,
        action: consented ? 'consent_given' : 'consent_revoked',
      });

      return NextResponse.json({ consent: newConsent.toObject() }, { status: 201 });
    }
  } catch (error) {
    console.error('Error updating consent:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

