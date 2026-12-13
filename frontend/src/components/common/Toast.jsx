// src/components/common/StatCard.jsx
// A number card (for example "Active Students 42") used on the dashboards and the Students / Faculty pages.
// Props: label, value, icon (a JSX icon), tone ('blue' | 'emerald' | 'violet' | 'amber'), hint, loading.
// CHANGED: the number now counts up (CountUp), the icon tile has a gradient, and the card lifts on hover.

import CountUp from './CountUp';
import { cardClass } from './ui';

const TONES = {
    blue: { tile: 'linear-gradient(135deg, #3b82f6, #2563eb)', glow: 'bg-blue-400/20', bar: 'bg-blue-500' },
    emerald: { tile: 'linear-gradient(135deg, #34d399, #059669)', glow: 'bg-emerald-400/20', bar: 'bg-emerald-500' },
    violet: { tile: 'linear-gradient(135deg, #a78bfa, #7c3aed)', glow: 'bg-violet-400/20', bar: 'bg-violet-500' },
    amber: { tile: 'linear-gradient(135deg, #fbbf24, #f59e0b)', glow: 'bg-amber-400/20', bar: 'bg-amber-500' },
};

function StatCard({ label, value, icon, tone = 'blue', hint, loading = false }) {
    const t = TONES[tone] || TONES.blue;

    return (
        <div className={`${cardClass} group relative overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl`}>
            {/* soft glow in the corner that grows on hover */}
            <div className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl transition duration-500 group-hover:scale-150 ${t.glow}`} />

            <div className="relative flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-500">{label}</p>
                    <div className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                        {loading ? (
                            <span className="inline-block h-8 w-14 animate-pulse rounded-lg bg-slate-100" />
                        ) : (
                            <CountUp value={value} />
                        )}
                    </div>
                    {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
                </div>
                <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg transition duration-300 group-hover:scale-110 group-hover:rotate-3"
                    style={{ background: t.tile }}
                >
                    {icon}
                </div>
            </div>

            {/* thin coloured line that appears at the bottom on hover */}
            <div className={`absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 transition duration-300 group-hover:scale-x-100 ${t.bar}`} />
        </div>
    );
}

export default StatCard;