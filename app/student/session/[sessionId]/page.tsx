'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { updateConsent, getSession, logout } from '@/lib/api';
import { useWebRTCConnection } from '@/hooks/useWebRTCConnection';
import { getUserFromToken } from '@/lib/user';

export default function StudentSessionPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;
  const [consented, setConsented] = useState(false);
  const [consentLoading, setConsentLoading] = useState(false);
  const [shareType, setShareType] = useState<'screen' | 'tab'>('screen');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [sessionName, setSessionName] = useState('');
  const user = getUserFromToken();
  const userId = user?.userId || '';

  const { isConnected, error: webrtcError, startSharing, stopSharing, localStream } = useWebRTCConnection({
    sessionId,
    userId,
    role: 'student',
    onError: (error) => {
      console.error('WebRTC error:', error);
    },
  });

  useEffect(() => {
    if (localStream && videoRef.current) {
      videoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    loadSession();
  }, [sessionId]);

  const loadSession = async () => {
    try {
      const data = await getSession(sessionId);
      setSessionName(data.session.name);
    } catch (err) {
      console.error('Failed to load session:', err);
    }
  };

  const handleConsent = async (value: boolean) => {
    try {
      setConsentLoading(true);
      await updateConsent(sessionId, value);
      setConsented(value);
    } catch (err) {
      console.error('Failed to update consent:', err);
      alert(err instanceof Error ? err.message : 'Failed to update consent');
    } finally {
      setConsentLoading(false);
    }
  };

  const handleStartSharing = async () => {
    try {
      const stream = await startSharing(shareType);
      if (stream && videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Failed to start sharing:', err);
      alert('Failed to start screen sharing. Please check your browser permissions.');
    }
  };

  const handleStopSharing = () => {
    stopSharing();
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-xl font-semibold text-gray-800">
              Session: {sessionName || 'Loading...'}
            </h1>
            <button
              onClick={() => logout()}
              className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!consented ? (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Screen Sharing Consent Required
            </h2>
            <p className="text-gray-600 mb-6">
              To participate in this monitoring session, you must provide explicit consent
              to share your screen. Your screen will be visible to the lecturer in real-time.
            </p>
            <div className="space-y-4">
              <button
                onClick={() => handleConsent(true)}
                disabled={consentLoading}
                className="w-full bg-green-600 text-white py-3 px-6 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
              >
                {consentLoading ? 'Processing...' : 'I Consent to Screen Sharing'}
              </button>
              <button
                onClick={() => router.push('/student/sessions')}
                className="w-full bg-gray-200 text-gray-800 py-3 px-6 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Decline and Return
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Screen Sharing Controls
              </h2>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Share Type
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="screen"
                      checked={shareType === 'screen'}
                      onChange={(e) => setShareType(e.target.value as 'screen')}
                      className="mr-2"
                    />
                    Full Screen
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="tab"
                      checked={shareType === 'tab'}
                      onChange={(e) => setShareType(e.target.value as 'tab')}
                      className="mr-2"
                    />
                    Browser Tab
                  </label>
                </div>
              </div>

              {webrtcError && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                  {webrtcError}
                </div>
              )}

              {!isConnected ? (
                <button
                  onClick={handleStartSharing}
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Start Sharing {shareType === 'screen' ? 'Screen' : 'Tab'}
                </button>
              ) : (
                <div className="space-y-4">
                  <button
                    onClick={handleStopSharing}
                    className="w-full bg-red-600 text-white py-3 px-6 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    Stop Sharing
                  </button>
                  <div className="bg-gray-100 rounded-lg p-4">
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      className="w-full rounded"
                      style={{ maxHeight: '400px' }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> You can stop sharing at any time. Your consent can
                also be revoked, which will end the monitoring session for you.
              </p>
            </div>

            <button
              onClick={() => handleConsent(false)}
              className="w-full bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300"
            >
              Revoke Consent
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

