'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getSession, endSession, logout } from '@/lib/api';
import { getUserFromToken } from '@/lib/user';
import { useWebRTCConnection } from '@/hooks/useWebRTCConnection';
import Link from 'next/link';

interface StudentStream {
  studentId: string;
  studentEmail: string;
  stream: MediaStream | null;
  peerConnection: RTCPeerConnection | null;
  videoElement: HTMLVideoElement | null;
}

export default function LecturerSessionPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;
  const [session, setSession] = useState<any>(null);
  const [students, setStudents] = useState<StudentStream[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const videoRefs = useRef<{ [key: string]: HTMLVideoElement | null }>({});
  const [studentStreams, setStudentStreams] = useState<Map<string, MediaStream>>(new Map());
  const user = getUserFromToken();
  const userId = user?.userId || '';

  // WebRTC connection for receiving student streams
  const { isConnected } = useWebRTCConnection({
    sessionId,
    userId,
    role: 'lecturer',
    onRemoteStream: (stream, fromUserId) => {
      setStudentStreams((prev) => {
        const newMap = new Map(prev);
        newMap.set(fromUserId, stream);
        return newMap;
      });
      // Update video element if it exists
      const videoElement = videoRefs.current[fromUserId];
      if (videoElement) {
        videoElement.srcObject = stream;
      }
    },
    onError: (error) => {
      console.error('WebRTC error:', error);
      setError(error.message);
    },
  });

  useEffect(() => {
    loadSession();
    // Poll for session updates
    const interval = setInterval(loadSession, 5000);
    return () => clearInterval(interval);
  }, [sessionId]);

  const loadSession = async () => {
    try {
      const data = await getSession(sessionId);
      setSession(data.session);

      // Update students list from consents
      const consentedStudents = data.consents.filter((c: any) => c.consented);
      setStudents((prev) => {
        const existingIds = new Set(prev.map((s) => s.studentId));
        const newStudents = consentedStudents
          .filter((c: any) => !existingIds.has(c.studentId))
          .map((c: any) => ({
            studentId: c.studentId,
            studentEmail: c.studentId, // In real app, fetch email from user table
            stream: null,
            peerConnection: null,
            videoElement: null,
          }));

        // Remove students who revoked consent
        const currentIds = new Set(consentedStudents.map((c: any) => c.studentId));
        const filtered = prev.filter((s) => currentIds.has(s.studentId));

        return [...filtered, ...newStudents];
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load session');
    } finally {
      setLoading(false);
    }
  };

  const handleEndSession = async () => {
    if (!confirm('Are you sure you want to end this session?')) return;

    try {
      await endSession(sessionId);
      router.push('/lecturer/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to end session');
    }
  };

  const setVideoRef = (studentId: string, element: HTMLVideoElement | null) => {
    videoRefs.current[studentId] = element;
    if (element) {
      const stream = studentStreams.get(studentId);
      if (stream) {
        element.srcObject = stream;
      }
    }
  };

  useEffect(() => {
    // Update video elements when streams change
    studentStreams.forEach((stream, studentId) => {
      const videoElement = videoRefs.current[studentId];
      if (videoElement && videoElement.srcObject !== stream) {
        videoElement.srcObject = stream;
      }
    });
  }, [studentStreams]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading session...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-4">
              <Link
                href="/lecturer/dashboard"
                className="text-blue-600 hover:text-blue-800"
              >
                ← Back to Dashboard
              </Link>
              <h1 className="text-xl font-semibold text-gray-800">
                {session?.name || 'Session'}
              </h1>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleEndSession}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                End Session
              </button>
              <button
                onClick={() => logout()}
                className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <div className="mb-6 flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-500">
              Status: <span className="font-semibold">{session?.status}</span>
            </p>
            <p className="text-sm text-gray-500">
              Active Students: {students.length}
            </p>
          </div>
        </div>

        {selectedStudent ? (
          <div className="space-y-4">
            <button
              onClick={() => setSelectedStudent(null)}
              className="text-blue-600 hover:text-blue-800"
            >
              ← Back to Grid View
            </button>
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">
                Student: {selectedStudent}
              </h2>
              <div className="bg-black rounded-lg aspect-video flex items-center justify-center">
                <video
                  ref={(el) => setVideoRef(selectedStudent, el)}
                  autoPlay
                  playsInline
                  className="max-w-full max-h-full"
                />
                {!studentStreams.has(selectedStudent) && (
                  <p className="text-white">Waiting for stream...</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Student Screens ({students.length})
            </h2>
            {students.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <p className="text-gray-500">
                  No students have consented to share their screens yet.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {students.map((student) => (
                  <div
                    key={student.studentId}
                    className="bg-white rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => setSelectedStudent(student.studentId)}
                  >
                    <div className="aspect-video bg-black rounded-t-lg flex items-center justify-center overflow-hidden">
                      <video
                        ref={(el) => setVideoRef(student.studentId, el)}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-contain"
                      />
                      {!studentStreams.has(student.studentId) && (
                        <p className="text-white text-sm">Waiting for stream...</p>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {student.studentEmail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Session Logs */}
        {session && (
          <div className="mt-8 bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Session Logs</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {/* Logs would be displayed here */}
              <p className="text-sm text-gray-500">Logs will appear here...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

