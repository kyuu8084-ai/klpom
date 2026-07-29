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
    setActiveAmbience(soundId);
    const soundObj = AMBIENT_SOUNDS.find(s => s.id === soundId);
    
    if (!soundObj || !soundObj.url) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
      return;
    }

    if (!audioRef.current) {
      console.warn("No audio element ref found!");
      return;
    }
    
    audioRef.current.pause();
    audioRef.current.src = soundObj.url;
    audioRef.current.volume = ambienceVolume || 0.3;
    
    audioRef.current.play().catch(e => {
      console.warn("Ambience play failed:", e);
    });
  };`;

code = code.replace(target, replace);
fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
console.log("Updated playAmbience logic 2");
