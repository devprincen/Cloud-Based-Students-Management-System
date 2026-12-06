// src/components/common/PageHeader.jsx
// REPLACES your old PageHeader.jsx. The props are the same as before (icon, title, subtitle),
// so AddStudent, EditStudent and Students need no change. New optional prop: action (a button on the right).

function PageHeader({ icon, title, subtitle, action }) {
    return (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                {icon && (
                    <div
                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg shadow-blue-500/25"
                        style={{ background: 'linear-gradient(135deg, #3b82f6, #4f46e5)' }}
                    >
                        {icon}
                    </div>
                )}
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
                    {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
                </div>
            </div>
            {action}
        </div>
    );
}

export default PageHeader;