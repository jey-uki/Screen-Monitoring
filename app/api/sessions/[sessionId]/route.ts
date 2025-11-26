import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { sessions, sessionLogs, studentConsents } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { sessionId } = params;
    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, sessionId))
      .limit(1);

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    // Get consents for this session
    const consents = await db
      .select()
      .from(studentConsents)
      .where(eq(studentConsents.sessionId, sessionId));

    // Get logs for this session
    const logs = await db
      .select()
      .from(sessionLogs)
      .where(eq(sessionLogs.sessionId, sessionId))
      .orderBy(sessionLogs.timestamp);

    return NextResponse.json({
      session,
      consents,
      logs,
    });
  } catch (error) {
    console.error('Error fetching session:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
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

    const body = await request.json();
    const { status } = body;

    // Check if user is the lecturer for this session
    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, sessionId))
      .limit(1);

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    if (session.lecturerId !== userId && userRole !== 'lecturer') {
      return NextResponse.json(
        { error: 'Only the session lecturer can update it' },
        { status: 403 }
      );
    }

    if (status === 'ended') {
      await db
        .update(sessions)
        .set({
          status: 'ended',
          endTime: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(sessions.id, sessionId));

      // Log session end
      await db.insert(sessionLogs).values({
        sessionId,
        action: 'session_ended',
        metadata: { lecturerId: userId },
      });
    }

    const [updatedSession] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, sessionId))
      .limit(1);

    return NextResponse.json({ session: updatedSession });
  } catch (error) {
    console.error('Error updating session:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

