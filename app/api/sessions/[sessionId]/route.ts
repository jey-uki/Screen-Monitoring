import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/db';
import { Session } from '@/db/models/Session';
import { SessionLog } from '@/db/models/SessionLog';
import { StudentConsent } from '@/db/models/StudentConsent';

export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { sessionId } = params;
    await connectDB();

    const session = await Session.findById(sessionId).lean();

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    // Get consents for this session
    const consents = await StudentConsent.find({ sessionId })
      .lean()
      .exec();

    // Get logs for this session
    const logs = await SessionLog.find({ sessionId })
      .sort({ timestamp: -1 })
      .lean()
      .exec();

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

    await connectDB();

    // Check if user is the lecturer for this session
    const session = await Session.findById(sessionId);

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    if (session.lecturerId.toString() !== userId && userRole !== 'lecturer') {
      return NextResponse.json(
        { error: 'Only the session lecturer can update it' },
        { status: 403 }
      );
    }

    if (status === 'ended') {
      session.status = 'ended';
      session.endTime = new Date();
      await session.save();

      // Log session end
      await SessionLog.create({
        sessionId,
        action: 'session_ended',
        metadata: { lecturerId: userId },
      });
    }

    return NextResponse.json({ session: session.toObject() });
  } catch (error) {
    console.error('Error updating session:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

