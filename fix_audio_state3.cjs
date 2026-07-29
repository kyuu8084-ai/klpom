const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const targetJSX = `      <audio 
        ref={audioRef} 
        src={activeAmbience !== 'none' ? AMBIENT_SOUNDS.find(s => s.id === activeAmbience)?.url || undefined : undefined} 
        loop 
        preload="auto"
        className="hidden"
      />`;

const replaceJSX = `      <audio 
        ref={audioRef} 
        loop 
        preload="auto"
        className="hidden"
        crossOrigin="anonymous"
      />`;

if (code.includes(targetJSX)) {
  code = code.replace(targetJSX, replaceJSX);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Fixed JSX");
} else {
  console.log("Could not find JSX");
}
