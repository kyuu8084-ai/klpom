const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const targetPlay = `  const playAmbience = (soundId: string) => {
    const soundObj = AMBIENT_SOUNDS.find(s => s.id === soundId);
    
    if (!soundObj || !soundObj.url || activeAmbience === soundId) {
      setActiveAmbience('none');
      if (audioRef.current) {
        audioRef.current.pause();
      }
      return;
    }

    setActiveAmbience(soundId);
    
    if (audioRef.current) {
       audioRef.current.volume = ambienceVolume || 0.3;
       // The play() will be handled automatically if autoPlay is used, 
       // but explicitly calling play() in the click handler is safer for mobile browsers.
       setTimeout(() => {
          if (audioRef.current) {
            const playPromise = audioRef.current.play();
            if (playPromise !== undefined) {
              playPromise.catch(e => {
                console.warn("Ambience play failed:", e);
                // addNotification(language === 'vi' ? 'Trình duyệt chặn phát. Vui lòng thử lại!' : 'Playback blocked. Please try again!', 'info');
                // setActiveAmbience('none');
              });
            }
          }
       }, 50);
    }
  };`;

const replacePlay = `  const playAmbience = (soundId: string) => {
    const soundObj = AMBIENT_SOUNDS.find(s => s.id === soundId);
    
    if (!soundObj || !soundObj.url || activeAmbience === soundId) {
      setActiveAmbience('none');
      if (audioRef.current) {
        audioRef.current.pause();
      }
      return;
    }

    setActiveAmbience(soundId);
    
    if (audioRef.current) {
       audioRef.current.src = soundObj.url;
       audioRef.current.volume = ambienceVolume || 0.3;
       // Play synchronously to satisfy browser policies
       const playPromise = audioRef.current.play();
       if (playPromise !== undefined) {
         playPromise.catch(e => {
           console.warn("Ambience play failed:", e);
           addNotification(language === 'vi' ? 'Trình duyệt chặn tự động phát. Vui lòng thử lại.' : 'Browser blocked autoplay. Please try again.', 'info');
         });
       }
    }
  };`;

if (code.includes(targetPlay)) {
  code = code.replace(targetPlay, replacePlay);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Fixed audio sync play");
} else {
  console.log("Could not find playAmbience logic to replace");
}
