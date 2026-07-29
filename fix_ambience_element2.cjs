const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col text-white font-inter bg-black overflow-hidden"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >`;

const replace = `  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col text-white font-inter bg-black overflow-hidden"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      <audio ref={audioRef} crossOrigin="anonymous" loop />`;

if (code.includes(target)) {
  code = code.replace(target, replace);
  
  // also remove the manual Audio creation
  const removeTarget = `    if (!audioRef.current) {
      const newAudio = new Audio();
      newAudio.loop = true;
      newAudio.crossOrigin = "anonymous";
      audioRef.current = newAudio;
    }`;
    
  code = code.replace(removeTarget, '');
  
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Added audio element");
} else {
  console.log("Target not found");
}
