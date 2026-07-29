const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

// 1. Remove the `<audio ref={audioRef} crossOrigin="anonymous" loop />`
code = code.replace('<audio ref={audioRef} crossOrigin="anonymous" loop />', '');

// 2. Rewrite the audio playing logic
const targetLogic = `  // Ambient sound player handler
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
      
      // Play synchronously to satisfy mobile browser policies
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => {
          console.warn("Ambience play failed:", e);
          addNotification(language === 'vi' ? 'Lỗi phát nhạc: ' + e.message : 'Play error: ' + e.message, 'info');
          setActiveAmbience('none');
        });
      }
    }
  };`;

const replaceLogic = `  // Init audio element on mount
  useEffect(() => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.loop = true;
      audio.crossOrigin = "anonymous";
      audioRef.current = audio;
    }
    
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  // Ambient sound player handler
  const playAmbience = (soundId: string) => {
    const soundObj = AMBIENT_SOUNDS.find(s => s.id === soundId);
    
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
      audioRef.current.crossOrigin = "anonymous";
    }
    
    const audio = audioRef.current;
    
    if (!soundObj || !soundObj.url) {
      audio.pause();
      audio.src = "";
      setActiveAmbience('none');
      return;
    }
    
    // If the same sound is already playing, pause it (toggle behavior)
    if (activeAmbience === soundId && !audio.paused) {
      audio.pause();
      setActiveAmbience('none');
      return;
    }

    setActiveAmbience(soundId);
    audio.pause();
    audio.src = soundObj.url;
    audio.load(); // Ensure the new source is loaded
    audio.volume = ambienceVolume || 0.3;
    
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(e => {
        console.warn("Ambience play failed:", e);
        addNotification(language === 'vi' ? 'Lỗi phát nhạc: ' + e.message : 'Play error: ' + e.message, 'info');
        setActiveAmbience('none');
      });
    }
  };`;

if (code.includes(targetLogic)) {
  code = code.replace(targetLogic, replaceLogic);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Updated audio logic");
} else {
  console.log("Could not find target logic");
}
