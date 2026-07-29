const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const playTarget = `  // Ambient sound player handler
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
    
    audioRef.current.play().then(() => {
      console.log("Started playing", soundId);
    }).catch(e => {
      console.error("Ambience play failed:", e);
      addNotification("Audio play failed: " + e.message, "info");
      setActiveAmbience('none');
    });
  };`;

const playReplace = `  // Ambient sound player handler
  const playAmbience = (soundId: string) => {
    setActiveAmbience(soundId);
    const soundObj = AMBIENT_SOUNDS.find(s => s.id === soundId);
    
    if (audioRef.current) {
      audioRef.current.pause();
    }
    
    if (!soundObj || !soundObj.url) {
      if (audioRef.current) {
        audioRef.current.src = "";
      }
      return;
    }

    if (!audioRef.current) {
      const newAudio = new Audio();
      newAudio.loop = true;
      audioRef.current = newAudio;
    }
    
    audioRef.current.src = soundObj.url;
    audioRef.current.volume = ambienceVolume || 0.3;
    
    audioRef.current.play().catch(e => {
      console.warn("Ambience play failed:", e);
      addNotification(language === 'vi' ? 'Không thể phát nhạc: ' + e.message : 'Cannot play audio: ' + e.message, 'info');
      setActiveAmbience('none');
    });
  };`;

code = code.replace(playTarget, playReplace);

// Remove the `<audio ref={audioRef} loop />` from JSX
code = code.replace('<audio ref={audioRef} loop />', '');

fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
console.log("Rewrote audio handler to use new Audio()");
