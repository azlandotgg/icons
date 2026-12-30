import { renderPng } from './download';

/** Falls back to a hidden textarea where the async clipboard API is missing, such as plain-HTTP pages on iOS. */
export async function copyText(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.append(field);
  field.select();
  const ok = document.execCommand('copy');
  field.remove();
  if (!ok) throw new Error('Copy failed');
}

/** The blob is passed as a promise so Safari keeps the click's permission while the image renders. */
export async function copyPng(svg: string, pixels: number) {
  if (!window.isSecureContext || typeof ClipboardItem === 'undefined') {
    throw new Error('Images need HTTPS');
  }
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': renderPng(svg, pixels) })]);
}
