const fs = require('fs');

// 1. Update SignalingServer.ts
let ss = fs.readFileSync('SignalingServer.ts', 'utf-8');
const mediaStateInsert = `
    socket.on("media-state", (payload: { roomId: string, peerId: string, isScreenSharing?: boolean, isCameraOff?: boolean }) => {
      socket.to(payload.roomId).emit("media-state", payload);
    });
`;
if (!ss.includes('socket.on("media-state"')) {
  ss = ss.replace('socket.on("send-message"', mediaStateInsert + '\n    socket.on("send-message"');
  fs.writeFileSync('SignalingServer.ts', ss, 'utf-8');
}

// 2. Update StudyRoom.tsx
let sr = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');
const interfaceInsert = `interface PeerState {
  peerId: string;
  stream?: MediaStream;
  profilePic?: string;
  userName?: string;
  isScreenSharing?: boolean;
  isCameraOff?: boolean;
}`;
sr = sr.replace(/interface PeerState \{[\s\S]*?\n\}/, interfaceInsert);

const stateInsert = `    socketRef.current.on("media-state", (payload: { peerId: string, isScreenSharing?: boolean, isCameraOff?: boolean }) => {
      setPeers(prev => prev.map(p => {
        if (p.peerId === payload.peerId) {
          return {
            ...p,
            ...(payload.isScreenSharing !== undefined && { isScreenSharing: payload.isScreenSharing }),
            ...(payload.isCameraOff !== undefined && { isCameraOff: payload.isCameraOff })
          };
        }
        return p;
      }));
    });`;
if (!sr.includes('socketRef.current.on("media-state"')) {
  sr = sr.replace('socketRef.current.on("receive-message"', stateInsert + '\n\n    socketRef.current.on("receive-message"');
}

// Ensure the local state broadcasts when toggled
// We'll replace the toggleCamera implementation to broadcast
const toggleCameraFind = `  const toggleCamera = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsCameraOff(!videoTrack.enabled);
      }
    }
  };`;
const toggleCameraReplace = `  const toggleCamera = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        const newCameraOff = !videoTrack.enabled;
        setIsCameraOff(newCameraOff);
        socketRef.current?.emit("media-state", { roomId, peerId: peerManagerRef.current?.getPeerId() || myPeerId, isCameraOff: newCameraOff });
      }
    }
  };`;
sr = sr.replace(toggleCameraFind, toggleCameraReplace);

// We'll also update toggleScreenShare
const toggleScreenShareFind1 = `      setIsScreenSharing(false);`;
const toggleScreenShareReplace1 = `      setIsScreenSharing(false);
      socketRef.current?.emit("media-state", { roomId, peerId: peerManagerRef.current?.getPeerId() || myPeerId, isScreenSharing: false, isCameraOff });`;
sr = sr.replace(toggleScreenShareFind1, toggleScreenShareReplace1);

const toggleScreenShareFind2 = `      setIsScreenSharing(true);`;
const toggleScreenShareReplace2 = `      setIsScreenSharing(true);
      socketRef.current?.emit("media-state", { roomId, peerId: peerManagerRef.current?.getPeerId() || myPeerId, isScreenSharing: true });`;
sr = sr.replace(toggleScreenShareFind2, toggleScreenShareReplace2);


// Now we update the rendering logic for peers
const peerRenderFind = `                {peer.stream ? (
                  <Video stream={peer.stream} />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-white/40 bg-zinc-900/90">
                    <div className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white text-xl font-bold">
                      {(peer.userName || "H").charAt(0).toUpperCase()}
                    </div>
                    <span className="text-xs font-semibold text-white/80">{peer.userName || (language === 'vi' ? 'Học viên' : 'Student')}</span>
                    <span className="text-[10px] text-white/40 uppercase tracking-widest">{language === 'vi' ? 'Sẵn sàng' : 'Ready'}</span>
                  </div>
                )}`;

const peerRenderReplace = `                {peer.stream && !peer.isCameraOff && !peer.isScreenSharing ? (
                  <Video stream={peer.stream} className="max-w-full max-h-full object-cover rounded-xl shadow-2xl" />
                ) : peer.stream && peer.isScreenSharing ? (
                  <Video stream={peer.stream} className="max-w-full max-h-full object-contain rounded-xl shadow-2xl" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-white/40 bg-zinc-900/90">
                    <div className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white text-xl font-bold">
                      {(peer.userName || "H").charAt(0).toUpperCase()}
                    </div>
                    <span className="text-xs font-semibold text-white/80">{peer.userName || (language === 'vi' ? 'Học viên' : 'Student')}</span>
                    <span className="text-[10px] text-white/40 uppercase tracking-widest">
                      {peer.isCameraOff ? (language === 'vi' ? 'Camera tắt' : 'Camera off') : (language === 'vi' ? 'Sẵn sàng' : 'Ready')}
                    </span>
                  </div>
                )}`;
sr = sr.replace(peerRenderFind, peerRenderReplace);

// Also update maximized rendering
const maxRenderFind = `                    if (!peer || !peer.stream) return (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-white/20 bg-zinc-900 rounded-3xl">
                        <Users size={80} />
                        <p className="text-sm uppercase tracking-widest">{t.waiting}</p>
                      </div>
                    );
                    return <Video stream={peer.stream} className="max-w-full max-h-full object-contain rounded-3xl shadow-2xl" />;`;

const maxRenderReplace = `                    if (!peer || (!peer.stream || (peer.isCameraOff && !peer.isScreenSharing))) return (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-white/20 bg-zinc-900 rounded-3xl">
                        <div className="w-32 h-32 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white text-5xl font-bold">
                          {(peer?.userName || "H").charAt(0).toUpperCase()}
                        </div>
                        <p className="text-sm uppercase tracking-widest">{peer?.isCameraOff ? (language === 'vi' ? 'Camera tắt' : 'Camera Off') : t.waiting}</p>
                      </div>
                    );
                    return <Video stream={peer.stream} className={peer.isScreenSharing ? "max-w-full max-h-full object-contain rounded-3xl shadow-2xl" : "w-full h-full object-cover rounded-3xl shadow-2xl"} />;`;
sr = sr.replace(maxRenderFind, maxRenderReplace);

fs.writeFileSync('src/components/StudyRoom.tsx', sr, 'utf-8');

console.log('done');
