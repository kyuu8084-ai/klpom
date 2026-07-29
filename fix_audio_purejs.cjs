const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

// 1. Remove the `<audio>` tag from JSX
code = code.replace('<audio ref={audioRef} loop className="hidden" preload="auto" />', '');

// 2. Find and replace playAmbience
const targetPlay = `  const playAmbience = (soundId: string) => {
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
    
    // Only set src if it changed
    if (audio.src !== soundObj.url) {
      audio.src = soundObj.url;
    }
    
    audio.volume = ambienceVolume || 0.3;
    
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

const replacePlay = `  const playAmbience = (soundId: string) => {
    const soundObj = AMBIENT_SOUNDS.find(s => s.id === soundId);
    
    // Stop any existing audio
    if (audioRef.current) {
      audioRef.current.pause();
    }
    
    if (!soundObj || !soundObj.url) {
      setActiveAmbience('none');
      return;
    }
    
    if (activeAmbience === soundId) {
      setActiveAmbience('none');
      return;
    }

    setActiveAmbience(soundId);
    
    // Create new audio instance for clean playback state
    const newAudio = new Audio(soundObj.url);
    newAudio.loop = true;
    newAudio.volume = ambienceVolume || 0.3;
    
    // Assign to ref before playing to ensure we can stop it later
    audioRef.current = newAudio;
    
    const playPromise = newAudio.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        console.log("Audio started successfully");
      }).catch(e => {
        console.warn("Ambience play failed:", e);
        addNotification(language === 'vi' ? 'Lỗi phát nhạc. Hãy nhấp lại vào biểu tượng âm nhạc!' : 'Playback error. Please click the music icon again!', 'info');
        setActiveAmbience('none');
      });
    }
  };`;

if (code.includes(targetPlay)) {
  code = code.replace(targetPlay, replacePlay);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Successfully replaced playAmbience with purely JS-based Audio object.");
} else {
  console.log("Could not find playAmbience logic to replace.");
}

