const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `  const playAmbience = async (soundId: string) => {
    const soundObj = AMBIENT_SOUNDS.find(s => s.id === soundId);
    const audio = audioRef.current;
    
    if (!audio) return;
    
    if (!soundObj || !soundObj.url) {
      audio.pause();
      setActiveAmbience('none');
      return;
    }
    
    // If the same sound is already playing, pause it (toggle behavior)
    if (activeAmbience === soundId && !audio.paused) {
      audio.pause();
      setActiveAmbience('none');
      return;
    }

    try {
      setActiveAmbience(soundId);
      audio.pause();
      audio.src = soundObj.url;
      audio.volume = ambienceVolume || 0.3;
      await audio.play();
    } catch (e: any) {
      console.warn("Ambience play failed:", e);
      addNotification(language === 'vi' ? 'Trình duyệt chặn tự động phát. Vui lòng bấm vào màn hình trước!' : 'Browser blocked autoplay. Please click anywhere on the screen first!', 'info');
      setActiveAmbience('none');
    }
  };`;

const replace = `  const playAmbience = (soundId: string) => {
    const soundObj = AMBIENT_SOUNDS.find(s => s.id === soundId);
    
    // Use the DOM node directly
    const audio = audioRef.current;
    if (!audio) {
       console.error("Audio ref is missing");
       return;
    }
    
    if (!soundObj || !soundObj.url) {
      audio.pause();
      setActiveAmbience('none');
      return;
    }
    
    if (activeAmbience === soundId && !audio.paused) {
      audio.pause();
      setActiveAmbience('none');
      return;
    }

    setActiveAmbience(soundId);
    audio.pause();
    
    // Set source and force load synchronously
    audio.src = soundObj.url;
    audio.volume = ambienceVolume || 0.3;
    audio.load();
    
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        console.log("Audio started successfully");
      }).catch(e => {
        console.warn("Ambience play failed:", e);
        addNotification(language === 'vi' ? 'Trình duyệt chặn phát. Vui lòng thử lại!' : 'Playback blocked. Please try again!', 'info');
        setActiveAmbience('none');
      });
    }
  };`;

code = code.replace(target, replace);
fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
console.log("Replaced playAmbience logic");
