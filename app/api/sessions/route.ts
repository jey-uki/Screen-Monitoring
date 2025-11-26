import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/db';
import { Session } from '@/db/models/Session';
import { SessionLog } from '@/db/models/SessionLog';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    if (userRole === 'lecturer') {
      // Get all sessions created by this lecturer
      const lecturerSessions = await Session.find({ lecturerId: userId })
        .sort({ createdAt: -1 })
        .lean();

      return NextResponse.json({ sessions: lecturerSessions });
    } else {
      // Get all active sessions for students
      const activeSessions = await Session.find({ status: 'active' })
        .sort({ createdAt: -1 })
        .lean();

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

    await connectDB();

    const newSession = await Session.create({
      lecturerId: userId,
      name,
      status: 'active',
    });

    // Log session creation
    await SessionLog.create({
      sessionId: newSession._id,
      action: 'session_started',
      metadata: { lecturerId: userId, sessionName: name },
    });

    return NextResponse.json({ session: newSession.toObject() }, { status: 201 });
  } catch (error) {
    console.error('Error creating session:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

