// Evening theme preference. Pure: the page reads localStorage through these helpers, guarded.
// The inline script in Site.astro repeats resolveTheme's rule before first paint, because it cannot import.
export type ThemePref = 'system' | 'light' | 'evening';
export type Theme = 'light' | 'evening';

export const THEME_KEY = 'lulwa:theme';

/** Anything that is not a known choice (junk in storage, a typo) falls back to following the device. */
export function parsePref(v: unknown): ThemePref {
  return v === 'light' || v === 'evening' ? v : 'system';
}

export function resolveTheme(pref: ThemePref, systemPrefersDark: boolean): Theme {
  if (pref === 'system') return systemPrefersDark ? 'evening' : 'light';
  return pref;
}
