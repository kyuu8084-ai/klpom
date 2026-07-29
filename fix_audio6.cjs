const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `      // small timeout to ensure src is loaded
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
      }, 50);`;

const replace = `      // Play synchronously to satisfy mobile browser policies
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => {
          console.warn("Ambience play failed:", e);
          addNotification(language === 'vi' ? 'Lỗi phát nhạc: ' + e.message : 'Play error: ' + e.message, 'error');
          setActiveAmbience('none');
        });
      }`;

code = code.replace(target, replace);
fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
console.log("Removed setTimeout in playAmbience");
