// src/components/common/StatCard.jsx
// NEW FILE: a number card (for example "Active Students 42") used on the dashboards and the Students page.
// Props: label, value, icon (a JSX icon), tone ('blue' | 'emerald' | 'violet' | 'amber'), hint, loading.

import { cardClass } from './ui';

const TONES = {
    blue: { box: 'bg-blue-50 text-blue-600', bar: 'bg-blue-500' },
    emerald: { box: 'bg-emerald-50 text-emerald-600', bar: 'bg-emerald-500' },
    violet: { box: 'bg-violet-50 text-violet-600', bar: 'bg-violet-500' },
    amber: { box: 'bg-amber-50 text-amber-600', bar: 'bg-amber-500' },
};

function StatCard({ label, value, icon, tone = 'blue', hint, loading = false }) {
    const t = TONES[tone] || TONES.blue;

    return (
        <div className={`${cardClass} group relative overflow-hidden p-5 transition duration-200 hover:-translate-y-0.5`}>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-500">{label}</p>
                    <div className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                        {loading ? (
                            <span className="inline-block h-8 w-14 animate-pulse rounded-lg bg-slate-100" />
                        ) : (
                            value
                        )}
                    </div>
                    {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
                </div>
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${t.box}`}>{icon}</div>
            </div>
            {/* thin coloured line that appears at the bottom on hover */}
            <div className={`absolute inset-x-0 bottom-0 h-1 opacity-0 transition group-hover:opacity-100 ${t.bar}`} />
        </div>
    );
}

export default StatCard;