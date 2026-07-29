const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const targetPlay = `  const playAmbience = (soundId: string) => {
    console.log("playAmbience called with:", soundId);
    
    // We update state first and let a useEffect handle playback
    setActiveAmbience((prevAmbience) => {
      console.log("Previous ambience:", prevAmbience, "New ambience:", soundId);
      if (prevAmbience === soundId) {
        return 'none'; // toggle off
      }
      return soundId;
    });
  };`;

const replacePlay = `  const playAmbience = (soundId: string) => {
    try {
      console.log("playAmbience called with:", soundId);
      setActiveAmbience(soundId);
    } catch(err) {
      alert("Error in playAmbience: " + err.message);
    }
  };`;

if (code.includes(targetPlay)) {
  code = code.replace(targetPlay, replacePlay);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Simplified playAmbience");
} else {
  console.log("Could not find targetPlay");
}
