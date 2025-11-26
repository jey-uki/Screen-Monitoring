import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { studentConsents, sessionLogs } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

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

    // Check if consent already exists
    const [existingConsent] = await db
      .select()
      .from(studentConsents)
      .where(
        and(
          eq(studentConsents.sessionId, sessionId),
          eq(studentConsents.studentId, userId)
        )
      )
      .limit(1);

    if (existingConsent) {
      // Update existing consent
      const [updatedConsent] = await db
        .update(studentConsents)
        .set({
          consented,
          consentedAt: consented ? new Date() : undefined,
          revokedAt: consented ? undefined : new Date(),
          updatedAt: new Date(),
        })
        .where(eq(studentConsents.id, existingConsent.id))
        .returning();

      // Log consent action
      await db.insert(sessionLogs).values({
        sessionId,
        studentId: userId,
        action: consented ? 'consent_given' : 'consent_revoked',
        metadata: { previousConsent: existingConsent.consented },
      });

      return NextResponse.json({ consent: updatedConsent });
    } else {
      // Create new consent
      const [newConsent] = await db
        .insert(studentConsents)
        .values({
          sessionId,
          studentId: userId,
          consented,
          consentedAt: consented ? new Date() : undefined,
        })
        .returning();

      // Log consent action
      await db.insert(sessionLogs).values({
        sessionId,
        studentId: userId,
        action: consented ? 'consent_given' : 'consent_revoked',
      });

      return NextResponse.json({ consent: newConsent }, { status: 201 });
    }
  } catch (error) {
    console.error('Error updating consent:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

