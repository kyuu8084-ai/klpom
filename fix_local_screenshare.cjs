const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

// Update the local video rendering in the grid
const localGridTarget = `              {isCameraOff && profilePic ? (
                <img src={profilePic} alt="Me" className="w-full h-full object-cover" />
              ) : isCameraOff ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-white/20">
                  <User size={48} />
                </div>
              ) : (
                <video
                  ref={userVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover bg-white/5"
                />
              )}`;

const localGridReplace = `              {isCameraOff && !isScreenSharing && profilePic ? (
                <img src={profilePic} alt="Me" className="w-full h-full object-cover" />
              ) : (isCameraOff && !isScreenSharing) ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-white/20">
                  <User size={48} />
                </div>
              ) : (
                <video
                  ref={userVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className={\`w-full h-full bg-white/5 \${isScreenSharing ? 'object-contain' : 'object-cover'}\`}
                />
              )}`;

code = code.replace(localGridTarget, localGridReplace);

// Update the maximized local video rendering
const localMaxTarget = `                  isCameraOff && profilePic ? (
                    <img src={profilePic} alt="Me" className="max-w-full max-h-full object-contain rounded-3xl" />
                  ) : isCameraOff ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-white/20 rounded-3xl">
                      <User size={120} />
                    </div>
                  ) : (
                    <video
                      ref={(el) => {
                        if (el && userVideoRef.current) {
                          el.srcObject = userVideoRef.current.srcObject;
                        }
                      }}
                      autoPlay
                      muted
                      playsInline
                      className="max-w-full max-h-full object-contain rounded-3xl shadow-2xl"
                    />
                  )`;

const localMaxReplace = `                  isCameraOff && !isScreenSharing && profilePic ? (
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

code = code.replace(localMaxTarget, localMaxReplace);

// Add useEffect to bind srcObject reliably for the local grid video
const useEffectTarget = `  // 1. Media Setup`;
const useEffectReplace = `  useEffect(() => {
    if (userVideoRef.current) {
      if (isScreenSharing && screenTrackRef.current) {
        const currentAudio = streamRef.current?.getAudioTracks()[0];
        const newStream = new MediaStream([screenTrackRef.current]);
        if (currentAudio) newStream.addTrack(currentAudio);
        userVideoRef.current.srcObject = newStream;
      } else if (streamRef.current) {
        userVideoRef.current.srcObject = streamRef.current;
      }
    }
  }, [isScreenSharing, isCameraOff, maximizedPeerId]);

  // 1. Media Setup`;

code = code.replace(useEffectTarget, useEffectReplace);

fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
console.log('Fixed local screen share rendering');
