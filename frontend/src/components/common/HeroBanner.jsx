// src/components/common/HeroBanner.jsx
// NEW FILE: the big blue welcome banner at the top of every dashboard.
// Props: eyebrow (small text above), title, subtitle, chips (array of short strings), children (buttons).

import { heroStyle } from './ui';

function HeroBanner({ eyebrow, title, subtitle, chips = [], children }) {
    return (
        <div
            className="relative overflow-hidden rounded-3xl p-7 text-white shadow-xl shadow-blue-900/10 sm:p-9"
            style={heroStyle}
        >
            {/* decorative circles */}
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-24 right-28 h-56 w-56 rounded-full bg-white/5" />
            <div className="pointer-events-none absolute left-1/3 top-0 h-24 w-24 rounded-full bg-white/5" />

            <div className="relative">
                {eyebrow && (
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-100">{eyebrow}</p>
                )}
                <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
                {subtitle && <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-100/90">{subtitle}</p>}

                {chips.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                        {chips.map((chip) => (
                            <span
                                key={chip}
                                className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur"
                            >
                                {chip}
                            </span>
                        ))}
                    </div>
                )}

                {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
            </div>
        </div>
    );
}

export default HeroBanner;