// Saved bookings, confirmation codes and loyalty points for the Lulwa demo.
// Storage key: lulwa:bookings (per-device, wrapped in try/catch).
import { fill } from './content';

export type BookingStatus = 'booked' | 'cancelled';

export interface Booking {
  code: string;
  name: string;
  phone: string;
  day: string; // yyyy-mm-dd
  start: number; // minutes from midnight
  dur: number; // minutes
  price: number; // JOD
  services: string[];
  stylist: string;
  status: BookingStatus;
  createdAt: number;
}

const KEY = 'lulwa:bookings';
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const isBooking = (x: unknown): x is Booking => {
  if (!x || typeof x !== 'object') return false;
  const b = x as Record<string, unknown>;
  return (
    typeof b.code === 'string' &&
    typeof b.day === 'string' &&
    typeof b.start === 'number' &&
    typeof b.dur === 'number' &&
    typeof b.price === 'number' &&
    Array.isArray(b.services) &&
    (b.status === 'booked' || b.status === 'cancelled')
  );
};

export const loadBookings = (): Booking[] => {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const arr: unknown = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter(isBooking) : [];
  } catch {
    return [];
  }
};

const saveBookings = (list: Booking[]) => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable: bookings still show for this visit only */
  }
};

const makeCode = (existing: Booking[]): string => {
  for (;;) {
    let s = '';
    for (let i = 0; i < 8; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    const code = `LU-${s.slice(0, 4)}-${s.slice(4)}`;
    if (!existing.some((b) => b.code === code)) return code;
  }
};

/** 1 loyalty point per JOD, credited at the visit. */
export const pointsFor = (price: number) => Math.floor(price);

/** Points on upcoming (not cancelled) bookings. */
export const pendingPoints = (list: Booking[]) =>
  list.reduce((n, b) => (b.status === 'booked' ? n + pointsFor(b.price) : n), 0);

export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const addBooking = (
  b: Pick<Booking, 'name' | 'phone' | 'day' | 'start' | 'dur' | 'price' | 'services' | 'stylist'>,
): Booking => {
  const list = loadBookings();
  const rec: Booking = { ...b, code: makeCode(list), status: 'booked', createdAt: Date.now() };
  saveBookings([rec, ...list]);
  return rec;
};

export const cancelBooking = (code: string): Booking | null => {
  const list = loadBookings();
  const hit = list.find((b) => b.code === code && b.status === 'booked');
  if (!hit) return null;
  hit.status = 'cancelled';
  saveBookings(list);
  return hit;
};

export interface MyOpts {
  lang: 'en' | 'ar';
  L: Record<string, string>;
  fmt: {
    price: (n: number) => string;
    dur: (n: number) => string;
    clock: (n: number) => string;
    day: (iso: string) => string;
  };
  toast: (msg: string) => void;
}

/** Renders the "My bookings" list. Returns a refresh() to call when the view opens. */
export const mountMyBookings = (root: HTMLElement, o: MyOpts) => {
  const L = o.L;
  const listEl = root.querySelector<HTMLElement>('[data-lu-my-list]');
  const pointsEl = root.querySelector<HTMLElement>('[data-lu-my-points]');
  const countEl = root.querySelector<HTMLElement>('[data-lu-my-count]');
  const emptyEl = root.querySelector<HTMLElement>('[data-lu-my-empty]');
  let armed: string | null = null; // booking code awaiting cancel confirmation

  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const btn = (cls: string, text: string, data: Record<string, string>) => {
    const b = el('button', cls, text);
    b.type = 'button';
    Object.entries(data).forEach(([k, v]) => (b.dataset[k] = v));
    return b;
  };
  const row = (label: string, value: string) => {
    const d = el('div', 'lu-mine__row');
    d.append(el('dt', '', label), el('dd', '', value));
    return d;
  };

  const card = (b: Booking) => {
    const cancelled = b.status === 'cancelled';
    const li = el('li', `lu-mine__card${cancelled ? ' is-cancelled' : ''}`);
    const head = el('div', 'lu-mine__head');
    head.append(
      el('strong', 'lu-mine__code', b.code),
      el('span', `lu-mine__badge${cancelled ? ' is-cancelled' : ''}`, cancelled ? L.statusCancelled : L.statusBooked),
    );
    const dl = el('dl', 'lu-mine__dl');
    dl.append(
      row(L.when, `${o.fmt.day(b.day)} · ${o.fmt.clock(b.start)} – ${o.fmt.clock(b.start + b.dur)}`),
      row(L.servicesLabel, b.services.join(o.lang === 'ar' ? '، ' : ', ')),
      row(L.stylistLabel, b.stylist),
      row(L.totalLabel, `${o.fmt.dur(b.dur)} · ${o.fmt.price(b.price)}`),
    );
    li.append(head, dl);
    if (!cancelled) {
      li.append(el('p', 'lu-hint', fill(L.earns, { n: pointsFor(b.price) })));
      const actions = el('div', 'lu-mine__actions');
      if (armed === b.code) {
        actions.append(
          btn('lu-btn lu-btn--plum lu-btn--sm', L.confirmCancel, { luMyYes: b.code }),
          btn('lu-btn lu-btn--line lu-btn--sm', L.keep, { luMyKeep: '1' }),
        );
      } else {
        actions.append(btn('lu-btn lu-btn--line lu-btn--sm', L.cancel, { luMyCancel: b.code }));
      }
      li.append(actions);
    }
    return li;
  };

  const render = () => {
    if (!listEl) return;
    const all = loadBookings();
    if (pointsEl) pointsEl.textContent = fill(L.pointsValue, { n: pendingPoints(all) });
    if (countEl) countEl.textContent = all.length ? fill(L.countLive, { n: all.length }) : '';
    if (emptyEl) emptyEl.hidden = all.length > 0;
    listEl.replaceChildren(...all.map(card));
  };

  listEl?.addEventListener('click', (e) => {
    const target = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!target || !listEl) return;
    const d = target.dataset;
    if (d.luMyCancel) {
      armed = d.luMyCancel;
      render();
      listEl.querySelector<HTMLButtonElement>('[data-lu-my-yes]')?.focus();
    } else if (d.luMyYes) {
      const hit = cancelBooking(d.luMyYes);
      armed = null;
      render();
      if (hit) o.toast(fill(L.cancelledToast, { code: hit.code }));
      listEl.tabIndex = -1;
      listEl.focus();
    } else if (d.luMyKeep) {
      armed = null;
      render();
      listEl.tabIndex = -1;
      listEl.focus();
    }
  });

  render();
  return { refresh: render };
};
