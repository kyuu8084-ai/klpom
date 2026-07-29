const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

// 1. Add useMemo for local stream
const useMemoTarget = `  const [ambienceVolume, setAmbienceVolume] = useState(0.3);`;
const useMemoReplace = `  const [ambienceVolume, setAmbienceVolume] = useState(0.3);

  const localDisplayStream = useMemo(() => {
    if (isScreenSharing && screenTrackRef.current) {
      const currentAudio = userStream?.getAudioTracks()[0];
      const newStream = new MediaStream([screenTrackRef.current]);
      if (currentAudio) newStream.addTrack(currentAudio);
      return newStream;
    }
    if (!isCameraOff && userStream) {
      return userStream;
    }
    return undefined;
  }, [isScreenSharing, isCameraOff, userStream]);`;
if (!code.includes('localDisplayStream')) {
  code = code.replace(useMemoTarget, useMemoReplace);
}

// 2. Replace the grid local video
const gridVideoTarget = `              {isCameraOff && !isScreenSharing && profilePic ? (
                <img src={profilePic} alt="Me" className="w-full h-full object-cover" />
              ) : (isCameraOff && !isScreenSharing) ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-white/20">
                  <User size={48} />
                </div>
              ) : (
                <video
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
                />
              )}`;

const gridVideoReplace = `              {!localDisplayStream && profilePic ? (
                <img src={profilePic} alt="Me" className="w-full h-full object-cover" />
              ) : !localDisplayStream ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-white/20">
                  <User size={48} />
                </div>
              ) : (
                <Video 
                  stream={localDisplayStream} 
                  muted 
                  className={\`w-full h-full bg-white/5 \${isScreenSharing ? 'object-contain' : 'object-cover'}\`} 
                />
              )}`;
code = code.replace(gridVideoTarget, gridVideoReplace);

// 3. Replace the maximized local video
const maxVideoTarget = `                  isCameraOff && !isScreenSharing && profilePic ? (
                    <img src={profilePic} alt="Me" className="max-w-full max-h-full object-contain rounded-3xl" />
                  ) : (isCameraOff && !isScreenSharing) ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-white/20 rounded-3xl">
                      <User size={120} />
                    </div>
                  ) : (
                    <video
                      ref={(el) => {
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
                      className="max-w-full max-h-full object-contain rounded-3xl shadow-2xl"
                    />
                  )`;

const maxVideoReplace = `                  {!localDisplayStream && profilePic ? (
                    <img src={profilePic} alt="Me" className="max-w-full max-h-full object-contain rounded-3xl shadow-2xl" />
                  ) : !localDisplayStream ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-white/20 rounded-3xl shadow-2xl">
                      <User size={120} />
                    </div>
                  ) : (
                    <Video 
                      stream={localDisplayStream} 
                      muted 
                      className="max-w-full max-h-full object-contain rounded-3xl shadow-2xl" 
                    />
                  )`;
code = code.replace(maxVideoTarget, maxVideoReplace);

// Remove the old useEffect we added earlier that might conflict
code = code.replace(/  useEffect\(\(\) => \{\n    if \(userVideoRef\.current\).*?\n  \}, \[isScreenSharing, isCameraOff, maximizedPeerId\]\);\n/s, '');

// Fix userVideoRef references since we removed it from the render
// Wait, userVideoRef is used elsewhere! In audio analysis maybe?
// We can just keep the ref and manually update it if it's used elsewhere, but actually Video component has its own ref.
// Let's check where userVideoRef is used.
fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
console.log("Refactored local video rendering");
