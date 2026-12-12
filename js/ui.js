const s = p => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
export const ICON = {
  menu: s('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  moon: s('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'),
  sun: s('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>'),
  home: s('<path d="M3 11l9-8 9 8M5 10v10h14V10"/>'),
  tools: s('<path d="M14 6a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-2-2z"/>'),
  chat: s('<path d="M4 5h16v11H9l-5 4z"/>'),
  music: s('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
  profil: s('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>'),
  lock: s('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  play: s('<path fill="currentColor" d="M7 4l13 8-13 8z"/>'),
  pause: s('<path fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z"/>'),
  prev: s('<path fill="currentColor" d="M18 4v16L8 12z"/><path d="M6 4v16"/>'),
  next: s('<path fill="currentColor" d="M6 4v16l10-8z"/><path d="M18 4v16"/>'),
  battery: s('<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 11v2"/>'),
  globe: s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
  users: s('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-5 13-5 14 0M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .5 3.5 2 4 5"/>'),
  eye: s('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  tiktok: s('<path d="M14 3v10.5a3.5 3.5 0 1 1-3-3.45V8.2A6 6 0 1 0 17 14V7.5A6 6 0 0 0 20 8V4.5A6 6 0 0 1 14 3z"/>'),
  wa: s('<path d="M20 11.5a8 8 0 0 1-12 6.9L4 20l1.7-3.8A8 8 0 1 1 20 11.5z"/><path d="M9.5 10.5c.5 1.5 2 3 3.5 3.5l1-1.2c.2-.2.5-.3.7-.2l1.4.5c.3.1.4.4.3.7A5 5 0 0 1 12 16a5 5 0 0 1-4-4c.1-.3.4-.4.7-.3l1.4.5c.2.1.3.4.2.7z"/>'),
  check: '<svg class="vf" width="18" height="18" viewBox="0 0 24 24" aria-label="Terverifikasi"><path fill="#1d9bf0" d="M12 1l3 2 3.5-.5 1 3.4 3 2-1.2 3.3 1.2 3.3-3 2-1 3.4L15 21l-3 2-3-2-3.5.5-1-3.4-3-2L3.7 12 2.5 8.7l3-2 1-3.4L9 3z"/><path d="M8 12l3 3 5-6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
