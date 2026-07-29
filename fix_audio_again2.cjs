const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `    setActiveAmbience(soundId);
    audio.pause();
    
    // Set source and force load synchronously
    audio.src = soundObj.url;
    audio.volume = ambienceVolume || 0.3;
    audio.load();
    
    const playPromise = audio.play();`;

const replace = `    setActiveAmbience(soundId);
    
    // Only set src if it changed
    if (audio.src !== soundObj.url) {
      audio.src = soundObj.url;
    }
    
    audio.volume = ambienceVolume || 0.3;
    
    const playPromise = audio.play();`;

code = code.replace(target, replace);
fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
console.log("Replaced playAmbience logic 2");
