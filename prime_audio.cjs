const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const targetBtn = `        <button 
          onClick={() => setIsAmbienceMenuOpen(!isAmbienceMenuOpen)}
          className=\`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all \${`;

const replaceBtn = `        <button 
          onClick={() => {
            setIsAmbienceMenuOpen(!isAmbienceMenuOpen);
            // Prime audio on first interaction
            if (audioRef.current && activeAmbience === 'none') {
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
          className=\`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all \${`;

if (code.includes(targetBtn)) {
  code = code.replace(targetBtn, replaceBtn);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Added prime logic back");
} else {
  console.log("Target not found");
}
