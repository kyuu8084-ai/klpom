const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const targetJoined = `      const myId = peerManagerRef.current?.getPeerId() || myPeerId;
      if (!payload.peerId || payload.peerId === myId) return;`;

const replaceJoined = `      const myId = peerManagerRef.current?.getPeerId() || myPeerId;
      if (!payload.peerId || payload.peerId === myId) return;
      
      // When someone joins, broadcast our current state so they know
      socketRef.current.emit("media-state", { 
        roomId, 
        peerId: myId, 
        isCameraOff: streamRef.current ? !streamRef.current.getVideoTracks()[0]?.enabled : true,
        isScreenSharing: !!screenTrackRef.current
      });`;

code = code.replace(targetJoined, replaceJoined);

fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
console.log("Updated user-joined");
