const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `                {maximizedPeerId === 'local' ? (
                  {!localDisplayStream && profilePic ? (
                    <img src={profilePic} alt="Me" className="max-w-full max-h-full object-contain rounded-3xl shadow-2xl" />
                  ) : !localDisplayStream ? (`;

const replace = `                {maximizedPeerId === 'local' ? (
                  !localDisplayStream && profilePic ? (
                    <img src={profilePic} alt="Me" className="max-w-full max-h-full object-contain rounded-3xl shadow-2xl" />
                  ) : !localDisplayStream ? (`;

if (code.includes(target)) {
  code = code.replace(target, replace);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Fixed syntax error");
} else {
  console.log("Target not found");
}
