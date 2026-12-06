// components/auth/AuthControls.jsx
// Reusable pieces for the login-style screens: pill input (with icon and show/hide password),
// pill select, the big gradient button, and the small icons they use.

import { useState } from 'react';

const Svg = ({ children, className = 'h-5 w-5' }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        {children}
    </svg>
);

export const MailIcon = () => (
    <Svg><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></Svg>
);
export const LockIcon = () => (
    <Svg><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></Svg>
);
export const UserIcon = () => (
    <Svg><circle cx="12" cy="8" r="4" /><path d="M4 21v-1a6 6 0 016-6h4a6 6 0 016 6v1" /></Svg>
);
export const UsersIcon = () => (
    <Svg><path d="M17 20v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M10 10a3 3 0 100-6 3 3 0 000 6zM21 20v-2a4 4 0 00-3-3.9" /></Svg>
);
export const EyeIcon = () => (
    <Svg><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></Svg>
);
export const EyeOffIcon = () => (
    <Svg>
        <path d="M3 3l18 18" />
        <path d="M10.6 6.1A9.7 9.7 0 0112 6c6 0 10 6 10 6a17 17 0 01-3.2 3.9M6.6 6.6A16.6 16.6 0 002 12s4 7 10 7c1.7 0 3.2-.4 4.5-1" />
        <path d="M9.9 9.9a3 3 0 004.2 4.2" />
    </Svg>
);
export const LoginIcon = () => (
    <Svg><path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3" /></Svg>
);
export const UserPlusIcon = () => (
    <Svg><path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" /></Svg>
);
export const SendIcon = () => (
    <Svg><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" /></Svg>
);
export const ChevronsRightIcon = () => (
    <Svg><path d="M13 17l5-5-5-5M6 17l5-5-5-5" /></Svg>
);
export const ChevronDownIcon = () => (
    <Svg className="h-4 w-4"><path d="M19 9l-7 7-7-7" /></Svg>
);

const fieldClass =
    'w-full rounded-full border border-slate-200/80 bg-white py-3.5 pl-12 pr-12 text-sm text-slate-800 shadow-sm shadow-blue-100 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-100';

const iconClass = 'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400';

// Pill input with a left icon. type="password" automatically gets a show/hide eye button.
export function AuthField({ id, label, icon, type = 'text', ...inputProps }) {
    const [visible, setVisible] = useState(false);
    const isPassword = type === 'password';

    return (
        <div>
            {/* The design shows only placeholders, so the label is kept for screen readers */}
            <label htmlFor={id} className="sr-only">{label}</label>
            <div className="relative">
                <span className={iconClass}>{icon}</span>
                <input
                    id={id}
                    type={isPassword && visible ? 'text' : type}
                    className={fieldClass}
                    {...inputProps}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setVisible((v) => !v)}
                        aria-label={visible ? 'Hide password' : 'Show password'}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600"
                    >
                        {visible ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                )}
            </div>
        </div>
    );
}

// Pill dropdown that matches AuthField
export function AuthSelect({ id, label, icon, children, ...selectProps }) {
    return (
        <div>
            <label htmlFor={id} className="sr-only">{label}</label>
            <div className="relative">
                <span className={iconClass}>{icon}</span>
                <select id={id} className={`${fieldClass} appearance-none`} {...selectProps}>
                    {children}
                </select>
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <ChevronDownIcon />
                </span>
            </div>
        </div>
    );
}

// Big gradient pill button: round icon on the left, label in the middle, chevrons on the right
export function AuthButton({ icon, loading, children, ...buttonProps }) {
    return (
        <button
            type="submit"
            disabled={loading}
            className="relative flex w-full items-center justify-center rounded-full py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
            style={{ background: 'linear-gradient(90deg, #1d4ed8 0%, #3b82f6 100%)' }}
            {...buttonProps}
        >
            <span className="absolute left-2 flex h-9 w-9 items-center justify-center rounded-full bg-white text-blue-600">
                {icon}
            </span>
            <span>{children}</span>
            <span className="absolute right-5 text-white/80">
                <ChevronsRightIcon />
            </span>
        </button>
    );
}