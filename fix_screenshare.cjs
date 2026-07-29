const fs = require('fs');

let code = fs.readFileSync('src/lib/PeerConnectionManager.ts', 'utf-8');

const replaceMethod = `
  public replaceStream(newStream: MediaStream) {
    this.localStream = newStream;
    this.calls.forEach(call => {
      if (call.peerConnection) {
        const senders = call.peerConnection.getSenders();
        
        // Handle Audio
        const audioTrack = newStream.getAudioTracks()[0];
        const audioSender = senders.find(s => s.track && s.track.kind === 'audio');
        if (audioSender && audioTrack) {
          audioSender.replaceTrack(audioTrack);
        }

        // Handle Video
        const videoTrack = newStream.getVideoTracks()[0];
        const videoSender = senders.find(s => s.track && s.track.kind === 'video');
        if (videoSender && videoTrack) {
          videoSender.replaceTrack(videoTrack);
        }
      }
    });
  }

  public getPeerId() {
`;

code = code.replace('  public getPeerId() {', replaceMethod);
fs.writeFileSync('src/lib/PeerConnectionManager.ts', code, 'utf-8');

console.log("Updated PeerConnectionManager.ts");
