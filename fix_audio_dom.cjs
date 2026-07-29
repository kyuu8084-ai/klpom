const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

// Remove the manual audio creation
const effectTarget = `  // Init audio element on mount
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
  }, []);`;
code = code.replace(effectTarget, '');

const playTarget = `  // Ambient sound player handler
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

const playReplace = `  // Ambient sound player handler
  const playAmbience = async (soundId: string) => {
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
  
code = code.replace(playTarget, playReplace);

// Inject <audio> tag near the top of the returned JSX
const jsxTarget = `    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col text-white font-inter bg-black overflow-hidden"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >`;
const jsxReplace = `    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col text-white font-inter bg-black overflow-hidden"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      <audio ref={audioRef} loop className="hidden" preload="auto" />`;

code = code.replace(jsxTarget, jsxReplace);

fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
console.log("Updated audio implementation");
