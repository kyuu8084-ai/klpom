const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `  return (
    <div className="w-full h-full relative overflow-hidden bg-black text-white selection:bg-white/30 font-sans" style={{ overscrollBehavior: 'none' }}>
      <AnimatePresence>
        {unlockedToastBadge && (
          <BadgeUnlockToast badge={unlockedToastBadge} onDismiss={() => setUnlockedToastBadge(null)} language={language} />
        )}
      </AnimatePresence>`;

const replace = `  return (
    <div className="w-full h-full relative overflow-hidden bg-black text-white selection:bg-white/30 font-sans" style={{ overscrollBehavior: 'none' }}>
      <audio ref={audioRef} loop crossOrigin="anonymous" />
      <AnimatePresence>
        {unlockedToastBadge && (
          <BadgeUnlockToast badge={unlockedToastBadge} onDismiss={() => setUnlockedToastBadge(null)} language={language} />
        )}
      </AnimatePresence>`;

if (code.includes(target)) {
  code = code.replace(target, replace);
  // Remove the 'new Audio()' creation since we now use the ref
  code = code.replace(`    if (!audioRef.current) {
      const newAudio = new Audio();
      newAudio.loop = true;
      newAudio.crossOrigin = "anonymous";
      audioRef.current = newAudio;
    }`, '');
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Added audio element");
} else {
  console.log("Target not found");
}
