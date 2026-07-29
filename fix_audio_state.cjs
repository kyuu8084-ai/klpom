const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const targetPlay = `  const playAmbience = (soundId: string) => {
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

if (code.includes(targetPlay)) {
  code = code.replace(targetPlay, replacePlay);
}

// Find JSX to insert <audio> tag
const jsxTarget = `      <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none" src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260315_073750_51473149-4350-4920-ae24-c8214286f323.mp4" />`;
const jsxReplace = `      <audio 
        ref={audioRef} 
        src={activeAmbience !== 'none' ? AMBIENT_SOUNDS.find(s => s.id === activeAmbience)?.url || undefined : undefined} 
        loop 
        preload="auto"
        className="hidden"
      />
      <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none" src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260315_073750_51473149-4350-4920-ae24-c8214286f323.mp4" />`;

code = code.replace(jsxTarget, jsxReplace);

fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
console.log("Replaced playAmbience logic and added JSX audio tag");
