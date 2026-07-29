const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `  // Ambient sound player handler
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

const replace = `  // Ambient sound player handler
  const playAmbience = (soundId: string) => {
    setActiveAmbience(soundId);
    const soundObj = AMBIENT_SOUNDS.find(s => s.id === soundId);
    
    if (audioRef.current) {
      audioRef.current.pause();
      if (!soundObj || !soundObj.url) {
        audioRef.current.src = "";
        return;
      }
      
      audioRef.current.src = soundObj.url;
      audioRef.current.volume = ambienceVolume || 0.3;
      audioRef.current.loop = true;
      
      // small timeout to ensure src is loaded
      setTimeout(() => {
        if (audioRef.current) {
          const playPromise = audioRef.current.play();
          if (playPromise !== undefined) {
            playPromise.catch(e => {
              console.warn("Ambience play failed:", e);
              addNotification(language === 'vi' ? 'Lỗi phát nhạc: ' + e.message : 'Play error: ' + e.message, 'error');
              setActiveAmbience('none');
            });
          }
        }
      }, 50);
    }
  };`;

code = code.replace(target, replace);
fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
console.log("Updated playAmbience logic 3");
