const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `        <button 
          onClick={() => { setIsAmbienceMenuOpen(!isAmbienceMenuOpen); if (audioRef.current && audioRef.current.src === '') { audioRef.current.play().catch(() => {}); audioRef.current.pause(); } }}
          className=\`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all \${
            activeAmbience !== 'none' || isAmbienceMenuOpen ? 'bg-white text-black shadow-lg shadow-white/10 scale-110' : 'bg-white/10 hover:bg-white/20 text-white'
          }\`
        >`;

const replace = `        <button 
          onClick={() => { 
            setIsAmbienceMenuOpen(!isAmbienceMenuOpen); 
            // Prime audio element on first user interaction with the menu button
            if (audioRef.current && audioRef.current.paused) { 
              const playPromise = audioRef.current.play();
              if (playPromise !== undefined) {
                playPromise.then(() => {
                  if (activeAmbience === 'none') {
                    audioRef.current?.pause();
                  }
                }).catch(() => {});
              }
            } 
          }}
          className=\`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all \${
            activeAmbience !== 'none' || isAmbienceMenuOpen ? 'bg-white text-black shadow-lg shadow-white/10 scale-110' : 'bg-white/10 hover:bg-white/20 text-white'
          }\`
        >`;

code = code.replace(target, replace);
fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
console.log("Updated prime logic");
