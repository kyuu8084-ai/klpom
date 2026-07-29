const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `    audioRef.current.play().catch(e => {
      console.warn("Ambience play failed:", e);
    });`;

const replace = `    audioRef.current.play().then(() => {
      console.log("Started playing", soundId);
    }).catch(e => {
      console.error("Ambience play failed:", e);
      addNotification("Audio play failed: " + e.message, "info");
      setActiveAmbience('none');
    });`;

code = code.replace(target, replace);
fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
