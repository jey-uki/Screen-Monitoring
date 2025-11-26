'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { getRTCConfiguration } from '@/lib/webrtc';

export interface UseWebRTCProps {
  onStream?: (stream: MediaStream) => void;
  onError?: (error: Error) => void;
}

export function useWebRTC({ onStream, onError }: UseWebRTCProps = {}) {
  const [isSharing, setIsSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);

  const startSharing = useCallback(async (shareType: 'screen' | 'tab' = 'screen') => {
    try {
      setError(null);
      const config = getRTCConfiguration();
      const peerConnection = new RTCPeerConnection(config);
      peerConnectionRef.current = peerConnection;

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

      streamRef.current = stream;
      setIsSharing(true);

      // Add tracks to peer connection
      stream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, stream);
      });

      // Handle track ended (user stops sharing)
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        stopSharing();
      });

      if (onStream) {
        onStream(stream);
      }

      // Create offer
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      return { offer, peerConnection };
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to start sharing');
      setError(error.message);
      if (onError) {
        onError(error);
      }
      throw error;
    }
  }, [onStream, onError]);

  const stopSharing = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    setIsSharing(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSharing();
    };
  }, [stopSharing]);

  return {
    isSharing,
    error,
    startSharing,
    stopSharing,
    stream: streamRef.current,
  };
}

