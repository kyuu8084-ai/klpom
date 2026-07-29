const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `<video
                  ref={userVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className={\`w-full h-full bg-white/5 \${isScreenSharing ? 'object-contain' : 'object-cover'}\`}
                />`;

const replace = `<video
                  ref={(el) => {
                    userVideoRef.current = el;
                    if (el) {
                      if (isScreenSharing && screenTrackRef.current) {
                        const currentAudio = streamRef.current?.getAudioTracks()[0];
                        const newStream = new MediaStream([screenTrackRef.current]);
                        if (currentAudio) newStream.addTrack(currentAudio);
                        el.srcObject = newStream;
                      } else if (streamRef.current) {
                        el.srcObject = streamRef.current;
                      }
                    }
                  }}
                  autoPlay
                  muted
                  playsInline
                  className={\`w-full h-full bg-white/5 \${isScreenSharing ? 'object-contain' : 'object-cover'}\`}
                />`;

if (code.includes(target)) {
  code = code.replace(target, replace);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Updated grid video ref callback");
} else {
  console.log("Could not find grid video target");
}
