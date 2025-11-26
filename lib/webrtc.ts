// WebRTC configuration and utilities

export interface RTCConfig {
  iceServers: RTCIceServer[];
}

export function getRTCConfiguration(): RTCConfig {
  const config: RTCConfig = {
    iceServers: [
      {
        urls: process.env.NEXT_PUBLIC_STUN_SERVER || 'stun:stun.l.google.com:19302',
      },
    ],
  };

  // Add TURN server if configured
  if (process.env.NEXT_PUBLIC_TURN_SERVER) {
    config.iceServers.push({
      urls: process.env.NEXT_PUBLIC_TURN_SERVER,
      // Add credentials if needed
      // username: process.env.TURN_USERNAME,
      // credential: process.env.TURN_CREDENTIAL,
    });
  }

  return config;
}

export function createPeerConnection(config: RTCConfig): RTCPeerConnection {
  return new RTCPeerConnection(config);
}

