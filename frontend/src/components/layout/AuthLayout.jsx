// components/layout/AuthLayout.jsx
// Shared frame for Login, Register, Forgot/Reset password:
// soft blue background, one centered rounded card, logo on top, two-tone heading.
// "title" can contain JSX, e.g. <>Welcome <span className="text-blue-600">Back</span></>

const CapIcon = (
    <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 9v6l9 5 9-5V9" />
    </svg>
);

function AuthLayout({ title, subtitle, children, footer }) {
    return (
        <div
            className="relative flex min-h-screen items-center justify-center overflow-hidden p-4"
            style={{ background: 'linear-gradient(135deg, #dbeafe 0%, #f8fafc 50%, #bfdbfe 100%)' }}
        >
            {/* Soft decorative glows */}
            <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blue-300/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-blue-400/30 blur-3xl" />

            <div className="relative w-full max-w-[420px] rounded-[32px] border border-white/70 bg-white/80 px-7 py-9 shadow-2xl shadow-blue-300/40 backdrop-blur">
                {/* Logo */}
                <div className="flex flex-col items-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/30">
                        {CapIcon}
                    </div>
                    <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-700">Campus SMS</p>
                </div>

                <h1 className="mt-5 text-center text-2xl font-semibold text-slate-900">{title}</h1>
                {subtitle && <p className="mt-2 text-center text-sm text-slate-500">{subtitle}</p>}

                <div className="mt-6">{children}</div>

                {footer && <div className="mt-6 text-center text-xs text-slate-500">{footer}</div>}
            </div>
        </div>
    );
}

export default AuthLayout;