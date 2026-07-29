const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const startIndex = code.indexOf('  // Ambient sound player handler');
const endIndex = code.indexOf('  const handleAmbienceVolumeChange');

if (startIndex !== -1 && endIndex !== -1) {
  const newFunc = `  // Ambient sound player handler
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
  };

`;
  
  code = code.substring(0, startIndex) + newFunc + code.substring(endIndex);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Forced audio rewrite.");
} else {
  console.log("Could not find bounds.");
}
