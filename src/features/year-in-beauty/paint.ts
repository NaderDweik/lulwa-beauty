// Draws the recap card on a canvas, in the page's language. Brand colours are fixed here on purpose:
// the card is an image, so it looks the same in light and dark themes.
import type { Recap } from './logic';
import type { en } from './strings';

export interface CardOpts {
  lang: 'en' | 'ar';
  copy: typeof en;
  recap: Recap;
  brand: string;
  domain: string;
  topName: string | null;
}

const W = 1080;
const H = 1350;
const PLUM = '#4a1f3d';
const PLUM_DEEP = '#2b1226';
const PEARL = '#fbf6f1';
const CHAMP = '#d6b47e';
const BLUSH = '#efcfc8';

export async function paintRecap(canvas: HTMLCanvasElement, o: CardOpts): Promise<void> {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no 2d context');

  const rtl = o.lang === 'ar';
  const serif = rtl ? '"El Messiri"' : '"Cormorant Garamond"';
  const body = rtl ? 'Almarai' : 'Jost';
  await document.fonts.ready;
  await Promise.all([
    document.fonts.load(`500 200px ${serif}`),
    document.fonts.load(`400 40px ${body}`),
    document.fonts.load(`700 40px ${body}`),
  ]).catch(() => undefined);

  const pad = 96;
  const x = rtl ? W - pad : pad;
  const align: CanvasTextAlign = rtl ? 'right' : 'left';
  ctx.direction = rtl ? 'rtl' : 'ltr';

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, PLUM);
  bg.addColorStop(1, PLUM_DEEP);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Soft rings behind the text, like the site's decorative circles.
  ctx.strokeStyle = 'rgba(214, 180, 126, 0.22)';
  ctx.lineWidth = 2;
  for (const r of [420, 560]) {
    ctx.beginPath();
    ctx.arc(rtl ? 180 : W - 180, 260, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const text = (s: string, y: number, font: string, color: string) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(s, x, y);
  };
  /** Shrinks a long word until it fits the card width. */
  const fit = (s: string, y: number, maxPx: number, weight: number, color: string) => {
    let px = maxPx;
    ctx.font = `${weight} ${px}px ${serif}`;
    while (ctx.measureText(s).width > W - pad * 2 && px > 40) { px -= 4; ctx.font = `${weight} ${px}px ${serif}`; }
    text(s, y, `${weight} ${px}px ${serif}`, color);
  };

  text(`${o.brand} · ${o.domain}`, 140, `500 44px ${serif}`, CHAMP);
  text(String(o.recap.year), 330, `500 220px ${serif}`, PEARL);
  text(o.copy.cardTitle, 400, `400 50px ${body}`, BLUSH);

  if (o.recap.sample) {
    const label = o.copy.cardSample;
    ctx.font = `700 26px ${body}`;
    const w = ctx.measureText(label).width + 56;
    const bx = rtl ? x - w : x;
    ctx.fillStyle = CHAMP;
    ctx.beginPath();
    ctx.roundRect(bx, 428, w, 48, 24);
    ctx.fill();
    ctx.fillStyle = PLUM_DEEP;
    ctx.textAlign = 'center';
    ctx.fillText(label, bx + w / 2, 461);
    ctx.textAlign = align;
  }

  const rows: { num: string; label: string; big?: boolean }[] = [
    { num: String(o.recap.visits), label: o.copy.stats.visits },
    { num: String(Math.round(o.recap.spend)), label: o.copy.stats.spent },
    { num: String(o.recap.looks), label: o.copy.stats.looks },
    { num: o.topName ?? o.copy.cardNone, label: o.copy.stats.top, big: true },
  ];
  let rule = 520;
  for (const r of rows) {
    ctx.fillStyle = 'rgba(214, 180, 126, 0.35)';
    ctx.fillRect(pad, rule, W - pad * 2, 2);
    if (r.big) fit(r.num, rule + 100, 84, 500, PEARL);
    else text(r.num, rule + 105, `500 110px ${serif}`, PEARL);
    text(r.label, rule + 175, `400 38px ${body}`, BLUSH);
    rule += 200;
  }

}

export const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('blob'))), 'image/png'));
