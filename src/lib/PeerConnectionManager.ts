import Peer, { MediaConnection, DataConnection } from 'peerjs';

export interface PeerUser {
  peerId: string;
  userName: string;
  stream?: MediaStream;
  connection?: DataConnection;
}

export class PeerConnectionManager {
  private peer: Peer;
  private calls: Map<string, MediaConnection> = new Map();
  private dataConnections: Map<string, DataConnection> = new Map();
  private onStreamCallback?: (peerId: string, stream: MediaStream, userName: string) => void;
  private onUserLeftCallback?: (peerId: string) => void;
  private localStream?: MediaStream;
  private userName: string;

  constructor(roomId: string, userName: string, localStream?: MediaStream) {
    this.userName = userName;
    this.localStream = localStream;
    
    this.peer = new Peer(undefined as any, {
      host: window.location.hostname,
      port: window.location.port ? parseInt(window.location.port) : (window.location.protocol === 'https:' ? 443 : 80),
      path: '/peerjs',
      secure: window.location.protocol === 'https:',
      debug: 3,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
          { urls: 'stun:stun2.l.google.com:19302' },
          { urls: 'stun:stun3.l.google.com:19302' },
          { urls: 'stun:stun4.l.google.com:19302' },
          { urls: 'stun:global.stun.twilio.com:3478' }
        ],
        sdpSemantics: 'unified-plan'
      }
    });

    this.setupEventListeners();
  }

  private setupEventListeners() {
    this.peer.on('open', (id) => {
      console.log('My Peer ID:', id);
    });

    this.peer.on('error', (err: any) => {
      console.warn('PeerJS connection warning:', err);
      if (err?.type === 'peer-unavailable') {
        const msg = err.message || '';
        const match = msg.match(/Could not connect to peer ([\w-]+)/);
        const unavailablePeerId = match ? match[1] : null;
        if (unavailablePeerId) {
          this.calls.get(unavailablePeerId)?.close();
          this.calls.delete(unavailablePeerId);
          this.dataConnections.get(unavailablePeerId)?.close();
          this.dataConnections.delete(unavailablePeerId);
        }
      }
    });

    // Handle incoming calls
    this.peer.on('call', (call) => {
      console.log('Incoming call from:', call.peer);
      let answerStream = this.localStream;
      if (!answerStream) {
        try {
          const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const dest = ctx.createMediaStreamDestination();
          answerStream = dest.stream;
          const canvas = document.createElement('canvas');
          canvas.width = 2; canvas.height = 2;
          const canvasStream = canvas.captureStream(0);
          const videoTrack = canvasStream.getVideoTracks()[0];
          if (videoTrack) answerStream.addTrack(videoTrack);
        } catch(e) {}
      }
      call.answer(answerStream);
      
      call.on('stream', (remoteStream) => {
        const userName = call.metadata?.userName || 'Student';
        this.onStreamCallback?.(call.peer, remoteStream, userName);
      });

      call.on('close', () => {
        this.onUserLeftCallback?.(call.peer);
      });

      this.calls.set(call.peer, call);
    });

    // Handle incoming data connections
    this.peer.on('connection', (conn) => {
      console.log('Incoming data connection from:', conn.peer);
      this.setupDataConnection(conn);
    });
  }

  private setupDataConnection(conn: DataConnection) {
    conn.on('open', () => {
      console.log('Data connection opened with:', conn.peer);
    });

    conn.on('data', (data) => {
      console.log('Received data from', conn.peer, ':', data);
      // Handle custom data channel logic here
    });

    conn.on('close', () => {
      this.dataConnections.delete(conn.peer);
    });

    this.dataConnections.set(conn.peer, conn);
  }

  public callUser(peerId: string, userName: string) {
    console.log('Calling user:', userName, '(', peerId, ')');

    let callStream = this.localStream;
    if (!callStream) {
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const dest = ctx.createMediaStreamDestination();
        callStream = dest.stream;
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 2;
          canvas.height = 2;
          const canvasStream = canvas.captureStream(0); // 0 fps
          const videoTrack = canvasStream.getVideoTracks()[0];
          if (videoTrack) {
            callStream.addTrack(videoTrack);
          }
        } catch (err) {
          console.warn("Could not create dummy video track", err);
        }
      } catch (e) {
        console.warn("Could not create dummy stream", e);
      }
    }

    if (!callStream) {
      console.warn("No stream available to initiate call");
      // Fallback to data connection only if we still couldn't get a stream
      const conn = this.peer.connect(peerId, {
        metadata: { userName: this.userName }
      });
      this.setupDataConnection(conn);
      return;
    }

    const call = this.peer.call(peerId, callStream, {
      metadata: { userName: this.userName }
    });

    call.on('stream', (remoteStream) => {
      this.onStreamCallback?.(peerId, remoteStream, userName);
    });

    call.on('close', () => {
      this.onUserLeftCallback?.(peerId);
    });

    call.on('error', (err) => {
      console.warn(`Call error with peer ${peerId}:`, err);
      this.calls.delete(peerId);
    });

    this.calls.set(peerId, call);

    // Also establish a data connection
    const conn = this.peer.connect(peerId, {
      metadata: { userName: this.userName }
    });
    conn.on('error', (err) => {
      console.warn(`Data connection error with peer ${peerId}:`, err);
      this.dataConnections.delete(peerId);
    });
    this.setupDataConnection(conn);
  }

  public onStream(callback: (peerId: string, stream: MediaStream, userName: string) => void) {
    this.onStreamCallback = callback;
  }

  public onUserLeft(callback: (peerId: string) => void) {
    this.onUserLeftCallback = callback;
  }


  public replaceStream(newStream?: MediaStream) {
    let actualStream = newStream;
    if (!actualStream) {
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const dest = ctx.createMediaStreamDestination();
        actualStream = dest.stream;
        const canvas = document.createElement('canvas');
        canvas.width = 2; canvas.height = 2;
        const canvasStream = canvas.captureStream(0);
        const videoTrack = canvasStream.getVideoTracks()[0];
        if (videoTrack) actualStream.addTrack(videoTrack);
      } catch(e) {}
    }
    
    this.localStream = actualStream;
    if (!actualStream) return;

    this.calls.forEach(call => {
      if (call.peerConnection) {
        const senders = call.peerConnection.getSenders();
        
        // Handle Audio
        const audioTrack = actualStream.getAudioTracks()[0];
        const audioSender = senders.find(s => s.track && s.track.kind === 'audio');
        if (audioSender && audioTrack) {
          audioSender.replaceTrack(audioTrack);
        }

        // Handle Video
        const videoTrack = actualStream.getVideoTracks()[0];
        const videoSender = senders.find(s => s.track && s.track.kind === 'video');
        if (videoSender && videoTrack) {
          videoSender.replaceTrack(videoTrack);
        }
      }
    });
  }

  public getPeerId() {

    return this.peer.id;
  }

  public onOpen(callback: (id: string) => void) {
    this.peer.on('open', callback);
  }

  public destroy() {
    this.peer.destroy();
    this.calls.forEach(call => call.close());
    this.dataConnections.forEach(conn => conn.close());
  }
}
