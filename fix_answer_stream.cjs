const fs = require('fs');
let code = fs.readFileSync('src/lib/PeerConnectionManager.ts', 'utf-8');

const targetAnswer = `    // Handle incoming calls
    this.peer.on('call', (call) => {
      console.log('Incoming call from:', call.peer);
      call.answer(this.localStream);`;

const replaceAnswer = `    // Handle incoming calls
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
      call.answer(answerStream);`;

if (code.includes(targetAnswer)) {
  code = code.replace(targetAnswer, replaceAnswer);
  fs.writeFileSync('src/lib/PeerConnectionManager.ts', code, 'utf-8');
  console.log("Fixed answer stream");
} else {
  console.log("Not found");
}
