const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const target = `const AMBIENT_SOUNDS = [
  { id: 'none', name: { en: 'None', vi: 'Tắt nhạc' }, icon: VolumeX, url: null },
  { id: 'rain', name: { en: 'Rain', vi: 'Tiếng mưa' }, icon: CloudRain, url: 'https://actions.google.com/sounds/v1/weather/rain_heavy_loud.ogg' },
  { id: 'forest', name: { en: 'Forest', vi: 'Khu rừng' }, icon: TreePine, url: 'https://actions.google.com/sounds/v1/ambiences/outdoor_summer_ambience.ogg' },
  { id: 'cafe', name: { en: 'Cafe', vi: 'Quán cà phê' }, icon: Coffee, url: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg' },
  { id: 'lofi', name: { en: 'Lofi Chill', vi: 'Lofi thư giãn' }, icon: Wind, url: 'https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3' },
];`;

const replace = `const AMBIENT_SOUNDS = [
  { id: 'none', name: { en: 'None', vi: 'Tắt nhạc' }, icon: VolumeX, url: null },
  { id: 'rain', name: { en: 'Rain', vi: 'Tiếng mưa' }, icon: CloudRain, url: 'https://res.cloudinary.com/avv55uce/video/upload/v1785316695/eryliaa-gentle-rain-for-relaxation-and-sleep-337279_kjbcn8.mp3' },
  { id: 'forest', name: { en: 'Forest', vi: 'Khu rừng' }, icon: TreePine, url: 'https://res.cloudinary.com/avv55uce/video/upload/v1785316797/audiopapkin-forest-ambience-296528_pbouzo.mp3' },
  { id: 'cafe', name: { en: 'Cafe', vi: 'Quán cà phê' }, icon: Coffee, url: 'https://res.cloudinary.com/avv55uce/video/upload/v1785317192/YTSave_YouTube_Media_VUFuXk0gECc_009_128k_sjwnrv.mp3' },
  { id: 'lofi', name: { en: 'Lofi Chill', vi: 'Lofi thư giãn' }, icon: Wind, url: 'https://res.cloudinary.com/avv55uce/video/upload/v1785317053/YTSave_YouTube_30-phut-nhac-Lofi-Chill-khong-loi-thu-gi_Media_ZX2mjf9dFH8_009_128k_j2tayp.mp3' },
];`;

if (code.includes(target)) {
  code = code.replace(target, replace);
  fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
  console.log("Replaced ambient sounds");
} else {
  console.log("Target not found");
}
