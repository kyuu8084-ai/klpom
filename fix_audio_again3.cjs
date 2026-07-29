const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const targetBtn = `        <button 
          onClick={() => { setIsAmbienceMenuOpen(!isAmbienceMenuOpen); if (audioRef.current && audioRef.current.src === '') { audioRef.current.play().catch(() => {}); audioRef.current.pause(); } }}
          className=\`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all \${
            activeAmbience !== 'none' || isAmbienceMenuOpen ? 'bg-white text-black shadow-lg shadow-white/10 scale-110' : 'bg-white/10 hover:bg-white/20 text-white'
          }\`
        >`;

const replaceBtn = `        <button 
          onClick={() => setIsAmbienceMenuOpen(!isAmbienceMenuOpen)}
          className=\`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all \${
            activeAmbience !== 'none' || isAmbienceMenuOpen ? 'bg-white text-black shadow-lg shadow-white/10 scale-110' : 'bg-white/10 hover:bg-white/20 text-white'
          }\`
        >`;

if (code.includes(targetBtn)) {
  code = code.replace(targetBtn, replaceBtn);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
}

