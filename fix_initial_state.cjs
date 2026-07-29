const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `        socketRef.current.emit("join-room", { roomId, peerId, userName: currentUserName });
      });`;

const replace = `        socketRef.current.emit("join-room", { roomId, peerId, userName: currentUserName });
        // Emit our initial state to the room so people know if we are muted/black screen
        setTimeout(() => {
          socketRef.current.emit("media-state", { roomId, peerId, isCameraOff: true, isScreenSharing: false });
        }, 1000);
      });`;

if (code.includes(target)) {
  code = code.replace(target, replace);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Updated StudyRoom");
}
