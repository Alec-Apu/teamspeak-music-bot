/// <reference types="vite/client" />

const wallpapers = [
  '/alec-theme/alec-background1.jpg',
  ...Object.values(import.meta.glob<string>('../assets/alec-wallpapers/*.jpg', {
    eager: true,
    import: 'default',
    query: '?url',
  })),
];

function chooseWallpaper() {
  const key = 'alec.wallpaper.last';
  let previous: string | null = null;
  try { previous = sessionStorage.getItem(key); } catch { /* storage can be unavailable */ }
  const choices = wallpapers.filter(url => url !== previous);
  const next = choices[Math.floor(Math.random() * choices.length)];
  try { sessionStorage.setItem(key, next); } catch { /* use random selection without history */ }
  return next;
}

export const wallpaper = chooseWallpaper();
