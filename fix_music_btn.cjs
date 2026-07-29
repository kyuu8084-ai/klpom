const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const targetBtn = `        <button 
          onClick={() => setIsAmbienceMenuOpen(!isAmbienceMenuOpen)}
          className=\`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all \${`;

const replaceBtn = `        <button 
          onClick={() => {
            setIsAmbienceMenuOpen(!isAmbienceMenuOpen);
            // Prime audio element on first user interaction with the menu button
            if (audioRef.current && audioRef.current.src === "") {
               audioRef.current.play().catch(() => {});
               audioRef.current.pause();
            }
          }}
          className=\`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all \${`;

if (code.includes(targetBtn)) {
  code = code.replace(targetBtn, replaceBtn);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Updated music button to prime audio");
} else {
  console.log("Could not find music button target");
}
