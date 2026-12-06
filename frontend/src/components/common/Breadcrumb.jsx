// src/components/common/Breadcrumb.jsx
// REPLACES your old Breadcrumb.jsx. The props are the same as before, so your pages need no change:
//   trail   = [{ label, onClick }]  the earlier steps
//   current = text of the page you are on
//   onHome  = click handler for the home icon
//   action  = a button shown on the right side

import { Fragment } from 'react';
import { ChevronRightIcon, HomeIcon } from './Icons';

function Breadcrumb({ trail = [], current, onHome, action }) {
    return (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <nav className="flex flex-wrap items-center gap-1 text-sm" aria-label="Breadcrumb">
                {onHome && (
                    <button
                        type="button"
                        onClick={onHome}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 ring-1 ring-slate-200 transition hover:text-blue-600 hover:ring-blue-200"
                        aria-label="Home"
                    >
                        <HomeIcon className="h-4 w-4" />
                    </button>
                )}

                {trail.map((item) => (
                    <Fragment key={item.label}>
                        <ChevronRightIcon className="h-4 w-4 text-slate-300" />
                        <button
                            type="button"
                            onClick={item.onClick}
                            className="rounded-md px-1.5 py-1 font-medium text-slate-500 transition hover:text-blue-600"
                        >
                            {item.label}
                        </button>
                    </Fragment>
                ))}

                {current && (
                    <>
                        <ChevronRightIcon className="h-4 w-4 text-slate-300" />
                        <span className="px-1.5 py-1 font-semibold text-slate-900">{current}</span>
                    </>
                )}
            </nav>

            {action}
        </div>
    );
}

export default Breadcrumb;