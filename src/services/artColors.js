export const DEFAULT_COLORS = ['#3a3a5c', '#1a1a2e', '#4a2c5a', '#222233'];

export function artColors(url) {
  return new Promise((resolve) => {
    if (!url) return resolve(DEFAULT_COLORS);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = c.height = 3;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, 3, 3);
        const px = (x, y) => {
          const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
          return `rgb(${Math.min(255, Math.round(r * 1.15))},${Math.min(255, Math.round(g * 1.15))},${Math.min(255, Math.round(b * 1.15))})`;
        };
        resolve([px(0, 0), px(2, 0), px(0, 2), px(2, 2)]);
      } catch {
        resolve(DEFAULT_COLORS);
      }
    };
    img.onerror = () => resolve(DEFAULT_COLORS);
    img.src = url;
  });
}
