'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { getRTCConfiguration } from '@/lib/webrtc';
import { connectSignaling, disconnectSignaling, getSignalingSocket } from '@/lib/signaling';

interface UseWebRTCConnectionProps {
  sessionId: string;
  userId: string;
  role: 'student' | 'lecturer';
  targetUserId?: string; // For lecturer: which student to connect to
  onRemoteStream?: (stream: MediaStream, fromUserId: string) => void;
  onError?: (error: Error) => void;
}

export function useWebRTCConnection({
  sessionId,
  userId,
  role,
  targetUserId,
  onRemoteStream,
  onError,
}: UseWebRTCConnectionProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const socketRef = useRef<any>(null);

  const handleIncomingOffer = useCallback(async (offer: RTCSessionDescriptionInit, fromUserId: string) => {
    const config = getRTCConfiguration();
    const pc = new RTCPeerConnection(config);
    peerConnectionsRef.current.set(fromUserId, pc);

    // Handle remote stream
    pc.ontrack = (event) => {
      if (event.streams[0] && onRemoteStream) {
        onRemoteStream(event.streams[0], fromUserId);
      }
    };

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit('ice-candidate', {
          candidate: event.candidate,
          sessionId,
          targetUserId: fromUserId,
        });
      }
    };

    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    if (socketRef.current) {
      socketRef.current.emit('webrtc-answer', {
        answer,
        sessionId,
        targetUserId: fromUserId,
      });
    }

    setIsConnected(true);
  }, [sessionId, onRemoteStream]);

  const handleIncomingAnswer = useCallback(async (answer: RTCSessionDescriptionInit, fromUserId: string) => {
    const pc = peerConnectionsRef.current.get(fromUserId);
    if (pc) {
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
      setIsConnected(true);
    }
  }, []);

  useEffect(() => {
    // Connect to signaling server
    const socket = connectSignaling(sessionId, userId, role);
    socketRef.current = socket;

    // Handle incoming offers (for lecturer receiving from students)
    socket.on('webrtc-offer', async ({ offer, fromUserId }: any) => {
      if (role === 'lecturer' && (!targetUserId || targetUserId === fromUserId)) {
        try {
          await handleIncomingOffer(offer, fromUserId);
        } catch (err) {
          console.error('Error handling offer:', err);
          if (onError) {
            onError(err instanceof Error ? err : new Error('Failed to handle offer'));
          }
        }
      }
    });

    // Handle incoming answers (for students receiving from lecturer)
    socket.on('webrtc-answer', async ({ answer, fromUserId }: any) => {
      if (role === 'student') {
        try {
          await handleIncomingAnswer(answer, fromUserId);
        } catch (err) {
          console.error('Error handling answer:', err);
          if (onError) {
            onError(err instanceof Error ? err : new Error('Failed to handle answer'));
          }
        }
      }
    });

    // Handle ICE candidates
    socket.on('ice-candidate', async ({ candidate, fromUserId }: any) => {
      const pc = peerConnectionsRef.current.get(fromUserId);
      if (pc && candidate) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
          console.error('Error adding ICE candidate:', err);
        }
      }
    });

    // Handle user joined/left events
    socket.on('user-joined', ({ userId: joinedUserId }: any) => {
      console.log('User joined:', joinedUserId);
    });

    socket.on('user-left', ({ userId: leftUserId }: any) => {
      const pc = peerConnectionsRef.current.get(leftUserId);
      if (pc) {
        pc.close();
        peerConnectionsRef.current.delete(leftUserId);
      }
    });

    return () => {
      // Cleanup
      disconnectSignaling();
      peerConnectionsRef.current.forEach((pc) => pc.close());
      peerConnectionsRef.current.clear();
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [sessionId, userId, role, targetUserId, handleIncomingOffer, handleIncomingAnswer, onError]);

  const stopSharing = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    peerConnectionsRef.current.forEach((pc) => pc.close());
    peerConnectionsRef.current.clear();
    setIsConnected(false);
  }, []);

  const startSharing = useCallback(async (shareType: 'screen' | 'tab' = 'screen') => {
    try {
      setError(null);
      const config = getRTCConfiguration();
      const pc = new RTCPeerConnection(config);

      // Get display media
      let stream: MediaStream;
      if (shareType === 'screen') {
        stream = await navigator.mediaDevices.getDisplayMedia({
          video: { mediaSource: 'screen' as MediaTrackConstraintSet['mediaSource'] },
          audio: true,
        });
      } else {
        stream = await navigator.mediaDevices.getDisplayMedia({
          video: { mediaSource: 'browser' as MediaTrackConstraintSet['mediaSource'] },
          audio: true,
        });
      }

      localStreamRef.current = stream;

      // Add tracks to peer connection
      stream.getTracks().forEach((track) => {
        pc.addTrack(track, stream);
      });

      // Handle track ended
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        stopSharing();
      });

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate && socketRef.current) {
          // Broadcast to all lecturers in the session
          socketRef.current.emit('ice-candidate', {
            candidate: event.candidate,
            sessionId,
            targetUserId: 'lecturer', // Broadcast to all lecturers
          });
        }
      };

      // Create and send offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      // Store peer connection (for student, we connect to lecturer)
      peerConnectionsRef.current.set('lecturer', pc);

      if (socketRef.current) {
        socketRef.current.emit('webrtc-offer', {
          offer,
          sessionId,
          targetUserId: 'lecturer', // Send to all lecturers
        });
      }

      setIsConnected(true);
      return stream;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to start sharing');
      setError(error.message);
      if (onError) {
        onError(error);
      }
      throw error;
    }
  }, [sessionId, stopSharing, onError]);

  return {
    isConnected,
    error,
    startSharing,
    stopSharing,
    localStream: localStreamRef.current,
  };
}

