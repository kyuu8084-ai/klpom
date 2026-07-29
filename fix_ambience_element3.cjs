const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `    
    audioRef.current.src = soundObj.url;
    audioRef.current.volume = ambienceVolume || 0.3;`;

const replace = `    
    if (!audioRef.current) return;
    audioRef.current.src = soundObj.url;
    audioRef.current.volume = ambienceVolume || 0.3;`;

if (code.includes(target)) {
  code = code.replace(target, replace);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Patched audioRef check");
} else {
  console.log("Target not found");
}
