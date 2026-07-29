const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const targetPlay = `  const playAmbience = (soundId: string) => {
    try {
      console.log("playAmbience called with:", soundId);
      setActiveAmbience(soundId);
    } catch(err) {
      alert("Error in playAmbience: " + err.message);
    }
  };`;

const replacePlay = `  const playAmbience = (soundId: string) => {
    setActiveAmbience((prev) => {
      return prev === soundId ? 'none' : soundId;
    });
  };`;

if (code.includes(targetPlay)) {
  code = code.replace(targetPlay, replacePlay);
  console.log("Fixed playAmbience");
}

const targetDiv = `className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 min-w-[300px] shadow-2xl"`;
const replaceDiv = `className="absolute z-[100] bottom-24 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 min-w-[300px] shadow-2xl pointer-events-auto"`;

if (code.includes(targetDiv)) {
  code = code.replace(targetDiv, replaceDiv);
  console.log("Fixed z-index");
}

fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
