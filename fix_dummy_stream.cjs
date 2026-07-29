const fs = require('fs');
let code = fs.readFileSync('src/lib/PeerConnectionManager.ts', 'utf-8');

const targetDummy = `        const dest = ctx.createMediaStreamDestination();
        callStream = dest.stream;`;

const replaceDummy = `        const dest = ctx.createMediaStreamDestination();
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
        }`;

if (code.includes(targetDummy)) {
  code = code.replace(targetDummy, replaceDummy);
  fs.writeFileSync('src/lib/PeerConnectionManager.ts', code, 'utf-8');
  console.log("Added dummy video track");
}
