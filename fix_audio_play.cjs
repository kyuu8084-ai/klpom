const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const targetPlay = `  const playAmbience = (soundId: string) => {
    setActiveAmbience((prev) => {
      return prev === soundId ? 'none' : soundId;
    });
  };`;

const replacePlay = `  const playAmbience = (soundId: string) => {
    const nextAmbience = activeAmbience === soundId ? 'none' : soundId;
    setActiveAmbience(nextAmbience);
    
    // Play synchronously to avoid browser autoplay blocking
    if (audioRef.current) {
      const soundObj = AMBIENT_SOUNDS.find(s => s.id === nextAmbience);
      if (!soundObj || !soundObj.url || nextAmbience === 'none') {
        audioRef.current.pause();
      } else {
        audioRef.current.src = soundObj.url;
        audioRef.current.volume = ambienceVolume || 0.3;
        audioRef.current.play().catch(e => console.warn("Direct play failed:", e));
      }
    }
  };`;

const targetEffect = `  useEffect(() => {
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

const replaceEffect = `  // Removed buggy useEffect for audio to ensure synchronous play`;

if (code.includes(targetPlay) && code.includes(targetEffect)) {
  code = code.replace(targetPlay, replacePlay);
  code = code.replace(targetEffect, replaceEffect);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Fixed audio autoplay issue");
} else {
  console.log("Could not find targets");
}
