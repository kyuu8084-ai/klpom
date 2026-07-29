const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const trackRefMatch = `  const screenTrackRef = useRef<MediaStreamTrack | null>(null);`;
code = code.replace(trackRefMatch, '');

const insertTarget = `  const [activeAmbience, setActiveAmbience] = useState('none');`;
code = code.replace(insertTarget, insertTarget + "\n  const screenTrackRef = useRef<MediaStreamTrack | null>(null);");

fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
console.log("Fixed ref order");
