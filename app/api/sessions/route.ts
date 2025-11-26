import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { sessions, sessionLogs } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (userRole === 'lecturer') {
      // Get all sessions created by this lecturer
      const lecturerSessions = await db
        .select()
        .from(sessions)
        .where(eq(sessions.lecturerId, userId))
        .orderBy(sessions.createdAt);

      return NextResponse.json({ sessions: lecturerSessions });
    } else {
      // Get all active sessions for students
      const activeSessions = await db
        .select()
        .from(sessions)
        .where(eq(sessions.status, 'active'))
        .orderBy(sessions.createdAt);

      return NextResponse.json({ sessions: activeSessions });
    }
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');

    if (!userId || userRole !== 'lecturer') {
      return NextResponse.json(
        { error: 'Only lecturers can create sessions' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Session name is required' },
        { status: 400 }
      );
    }

    const [newSession] = await db
      .insert(sessions)
      .values({
        lecturerId: userId,
        name,
        status: 'active',
      })
      .returning();

    // Log session creation
    await db.insert(sessionLogs).values({
      sessionId: newSession.id,
      action: 'session_started',
      metadata: { lecturerId: userId, sessionName: name },
    });

    return NextResponse.json({ session: newSession }, { status: 201 });
  } catch (error) {
    console.error('Error creating session:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

