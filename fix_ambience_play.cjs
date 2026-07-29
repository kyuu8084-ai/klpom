const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `  // Ambient sound player handler
  const playAmbience = (soundId: string) => {
    setActiveAmbience(soundId);
    const soundObj = AMBIENT_SOUNDS.find(s => s.id === soundId);
    if (!soundObj || !soundObj.url) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      return;
    }

    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
    }
    
    audioRef.current.src = soundObj.url;
    audioRef.current.volume = ambienceVolume;
    audioRef.current.play().catch(e => {
      console.warn("Ambience play failed:", e);
    });
  };`;

const replace = `  // Ambient sound player handler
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

    if (!audioRef.current) {
      const newAudio = new Audio();
      newAudio.loop = true;
      newAudio.crossOrigin = "anonymous";
      audioRef.current = newAudio;
    }
    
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

if (code.includes(target)) {
  code = code.replace(target, replace);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Updated playAmbience logic");
} else {
  console.log("Target not found");
}
