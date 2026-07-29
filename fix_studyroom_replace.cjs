const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const targetCall = `        // Re-call everyone with the camera stream
        if (peerManagerRef.current && streamRef.current) {
           peerManagerRef.current.replaceStream(streamRef.current);
        }`;

const replaceCall = `        // Re-call everyone with the camera stream
        if (peerManagerRef.current) {
           peerManagerRef.current.replaceStream(streamRef.current || undefined);
        }`;

if (code.includes(targetCall)) {
  code = code.replace(targetCall, replaceCall);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Fixed study room replace stream");
} else {
  console.log("Target not found");
}
