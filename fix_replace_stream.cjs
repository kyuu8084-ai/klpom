const fs = require('fs');
let code = fs.readFileSync('src/lib/PeerConnectionManager.ts', 'utf-8');

const targetReplace = `  public replaceStream(newStream: MediaStream) {
    this.localStream = newStream;
    this.calls.forEach(call => {`;

const replaceReplace = `  public replaceStream(newStream?: MediaStream) {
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

    this.calls.forEach(call => {`;

if (code.includes(targetReplace)) {
  code = code.replace(targetReplace, replaceReplace);
  
  // also need to change `newStream` to `actualStream` inside the function
  code = code.replace(/newStream\.getAudioTracks/g, "actualStream.getAudioTracks");
  code = code.replace(/newStream\.getVideoTracks/g, "actualStream.getVideoTracks");
  
  fs.writeFileSync('src/lib/PeerConnectionManager.ts', code, 'utf-8');
  console.log("Fixed replace stream");
} else {
  console.log("Not found replaceStream");
}
