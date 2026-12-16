// Reads an image file, center-crops it to a square and returns a JPEG data URL.
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

export function cropToSquare(file: File, size = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const rd = new FileReader();
    rd.onerror = () => reject(new Error('read failed'));
    rd.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('decode failed'));
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = c.height = size;
        const m = Math.min(img.width, img.height);
        const ctx = c.getContext('2d');
        if (!ctx) return reject(new Error('no canvas'));
        ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, size, size);
        resolve(c.toDataURL('image/jpeg', 0.85));
      };
      img.src = rd.result as string;
    };
    rd.readAsDataURL(file);
  });
}
