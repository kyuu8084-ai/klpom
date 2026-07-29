const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const targetPlay = `  const playAmbience = (soundId: string) => {
    setActiveAmbience((prevAmbience) => {
      const soundObj = AMBIENT_SOUNDS.find(s => s.id === soundId);
      
      if (!soundObj || !soundObj.url || prevAmbience === soundId) {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        return 'none';
      }

      if (audioRef.current) {
         audioRef.current.src = soundObj.url;
         audioRef.current.volume = ambienceVolume || 0.3;
         const playPromise = audioRef.current.play();
         if (playPromise !== undefined) {
           playPromise.catch(e => {
             console.warn("Ambience play failed:", e);
             // It's okay if it fails, the user can click again or interact
           });
         }
      }
      return soundId;
    });
  };`;

const replacePlay = `  const playAmbience = (soundId: string) => {
    console.log("playAmbience called with:", soundId);
    
    // We update state first and let a useEffect handle playback
    setActiveAmbience((prevAmbience) => {
      console.log("Previous ambience:", prevAmbience, "New ambience:", soundId);
      if (prevAmbience === soundId) {
        return 'none'; // toggle off
      }
      return soundId;
    });
  };`;

const targetEffect = `  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = ambienceVolume;
    }
  }, [ambienceVolume]);`;

const replaceEffect = `  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = ambienceVolume;
    }
  }, [ambienceVolume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const soundObj = AMBIENT_SOUNDS.find(s => s.id === activeAmbience);
    
    if (!soundObj || !soundObj.url || activeAmbience === 'none') {
      audio.pause();
      return;
    }
    
    audio.src = soundObj.url;
    audio.volume = ambienceVolume || 0.3;
    
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(e => {
        console.warn("Ambience auto-play failed:", e);
      });
    }
  }, [activeAmbience]);`;

if (code.includes(targetPlay) && code.includes(targetEffect)) {
  code = code.replace(targetPlay, replacePlay);
  code = code.replace(targetEffect, replaceEffect);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Refactored playAmbience logic to use useEffect");
} else {
  console.log("Could not find targets");
}
