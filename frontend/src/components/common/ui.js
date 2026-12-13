// src/components/common/ui.js
// NEW FILE: one place for the look of the whole app (cards, inputs, buttons, hero gradient).
// Change a value here and every page changes with it.

// White card with a soft border and a very light shadow
export const cardClass =
    'rounded-2xl bg-white ring-1 ring-slate-200/70 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_30px_-12px_rgba(15,23,42,0.10)]';

// Text input / select / textarea
export const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 ' +
    'outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100';

// Main blue button
export const primaryBtn =
    'inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white ' +
    'shadow-lg shadow-blue-600/25 transition hover:-translate-y-0.5 hover:bg-blue-700 ' +
    'disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0';

// White button with a border
export const ghostBtn =
    'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm ' +
    'font-medium text-slate-700 transition hover:bg-slate-50';

// Buttons that sit on top of the blue hero banner
export const heroBtn =
    'inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-sm ' +
    'transition hover:bg-blue-50';
export const heroBtnGhost =
    'inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ' +
    'ring-1 ring-white/25 transition hover:bg-white/25';

// Blue to violet gradient used by the hero banners (inline style so it always renders)
// CHANGED: colours made brighter (was a darker #1d4ed8 start) so the banner feels fresh and on-brand blue
export const heroStyle = {
    background: 'linear-gradient(120deg, #2563eb 0%, #4f7cf7 45%, #7c6cf5 100%)',
};

// "Prince Nath" -> "PN"
export const initialsOf = (first = '', last = '') =>
    `${String(first).trim().charAt(0)}${String(last).trim().charAt(0)}`.toUpperCase() || '?';

// Soft avatar colours, picked by id so the same person always gets the same colour
const AVATAR_TONES = [
    'bg-blue-100 text-blue-700',
    'bg-emerald-100 text-emerald-700',
    'bg-amber-100 text-amber-700',
    'bg-violet-100 text-violet-700',
    'bg-rose-100 text-rose-700',
    'bg-cyan-100 text-cyan-700',
];
export const avatarTone = (id = 0) => AVATAR_TONES[Number(id) % AVATAR_TONES.length];

// Reads the best error text from an axios error
export const errorText = (err, fallback = 'Something went wrong. Please try again.') =>
    err?.response?.data?.errors?.join(', ') || err?.response?.data?.message || fallback;