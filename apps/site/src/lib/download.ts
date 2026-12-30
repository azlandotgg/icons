function save(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSvg(svg: string, filename: string) {
  save(new Blob([`${svg}\n`], { type: 'image/svg+xml' }), filename);
}

/**
 * Rasterizes the SVG on a square canvas of the given size.
 * An image has no surrounding text color, so an uncolored icon is drawn black.
 */
export function renderPng(svg: string, pixels: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const source = URL.createObjectURL(new Blob([svg.replaceAll('currentColor', '#000')], { type: 'image/svg+xml' }));
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = pixels;
      canvas.height = pixels;
      canvas.getContext('2d')?.drawImage(image, 0, 0, pixels, pixels);
      URL.revokeObjectURL(source);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG export failed'))));
    };
    image.onerror = () => reject(new Error('SVG could not be loaded'));
    image.src = source;
  });
}

export async function downloadPng(svg: string, filename: string, pixels: number) {
  save(await renderPng(svg, pixels), filename);
}
