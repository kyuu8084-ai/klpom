const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `  // Ambient sound player handler
  const playAmbience = (soundId: string) => {
    setActiveAmbience(soundId);
    const soundObj = AMBIENT_SOUNDS.find(s => s.id === soundId);
    
    // Always pause if something is currently playing
    if (audioRef.current) {
      audioRef.current.pause();
    }
    
    if (!soundObj || !soundObj.url) {
      return;
    }

    if (!audioRef.current) return;
    audioRef.current.src = soundObj.url;
    audioRef.current.volume = ambienceVolume || 0.3;
    
    // Use a small timeout to let the browser process the src change
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play().catch(e => {
          console.warn("Ambience play failed:", e);
        });
      }
    }, 50);
  };`;

const replace = `  // Ambient sound player handler
  const playAmbience = (soundId: string) => {
    console.log("Playing ambience:", soundId);
    setActiveAmbience(soundId);
    const soundObj = AMBIENT_SOUNDS.find(s => s.id === soundId);
    
    if (audioRef.current) {
      audioRef.current.pause();
    } else {
      console.warn("audioRef is null when trying to pause");
    }
    
    if (!soundObj || !soundObj.url) {
      console.log("No sound or URL for:", soundId);
      return;
    }

    if (!audioRef.current) {
      console.error("audioRef is null when trying to play", soundId);
      return;
    }
    
    console.log("Setting src to", soundObj.url);
    audioRef.current.src = soundObj.url;
    audioRef.current.volume = ambienceVolume || 0.3;
    
    // Use a small timeout to let the browser process the src change
    setTimeout(() => {
      if (audioRef.current) {
        console.log("Calling play()");
        audioRef.current.play().catch(e => {
          console.warn("Ambience play failed:", e);
        });
      }
    }, 50);
  };`;

if (code.includes(target)) {
  code = code.replace(target, replace);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Added logs to playAmbience");
} else {
  console.log("Target not found");
}
