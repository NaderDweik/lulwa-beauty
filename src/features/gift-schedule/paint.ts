// Paints a gift card (markup in GiftCard.astro) and prints one card on its own. DOM only; the rules are in logic.ts.
import type { CardText } from './logic';

export interface CardDefaults { to: string; from: string; msg: string; }

const set = (card: HTMLElement, sel: string, text: string) => {
  const el = card.querySelector<HTMLElement>(sel);
  if (el) el.textContent = text;
};

/** Writes the card's text and design. Empty fields show the defaults and the message placeholder style. */
export function paintCard(card: HTMLElement, v: CardText, d: CardDefaults): void {
  card.dataset.design = v.design;
  set(card, '[data-lu-gval]', v.value);
  const svc = card.querySelector<HTMLElement>('[data-lu-gsvc]');
  if (svc) {
    svc.hidden = !v.svc;
    svc.textContent = v.svc;
  }
  set(card, '[data-lu-gto]', v.to || d.to);
  set(card, '[data-lu-gfrom]', v.from || d.from);
  const msg = card.querySelector<HTMLElement>('[data-lu-gmsg]');
  if (msg) {
    msg.textContent = v.msg || d.msg;
    msg.classList.toggle('is-ph', !v.msg);
  }
  set(card, '[data-lu-gcode]', v.code);
}

/**
 * Prints only `node`: the print styles (GiftSchedule.astro) hide the rest of the page. The node is shown for the
 * print and put back afterwards, so a hidden sheet stays hidden on screen.
 */
export function printNode(node: HTMLElement, sheet = false): void {
  const wasHidden = node.hidden;
  node.hidden = false;
  node.classList.add('gs-print');
  if (sheet) document.body.classList.add('gs-sheet-print');
  // Everything off the path to the card is taken out of the layout for the print (see the print rules in
  // GiftSchedule.astro). Hiding it with visibility alone would keep its height and print blank pages.
  const kept: HTMLElement[] = [];
  for (let n: HTMLElement | null = node.parentElement; n && n !== document.documentElement; n = n.parentElement) {
    n.classList.add('gs-keep');
    kept.push(n);
  }
  const done = () => {
    node.classList.remove('gs-print');
    node.hidden = wasHidden;
    document.body.classList.remove('gs-sheet-print');
    kept.forEach((n) => n.classList.remove('gs-keep'));
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  window.print();
}
