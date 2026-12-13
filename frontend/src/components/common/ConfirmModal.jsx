// src/components/common/ConfirmModal.jsx
// NEW FILE: a nice popup that asks "Are you sure?" before something risky (delete, deactivate).
// It replaces window.confirm. Closes with the Cancel button, a click outside, or the Escape key.
//
// Props: open, title, message, confirmLabel, tone ('danger' | 'primary'), loading, onConfirm, onCancel

import { useEffect } from 'react';
import { AlertIcon } from './Icons';

function ConfirmModal({
    open,
    title,
    message,
    confirmLabel = 'Confirm',
    tone = 'danger',
    loading = false,
    onConfirm,
    onCancel,
}) {
    // Escape key closes the popup
    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => {
            if (e.key === 'Escape' && !loading) onCancel();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, loading, onCancel]);

    if (!open) return null;

    const isDanger = tone === 'danger';

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div
                className="anim-fade-in absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
                onClick={loading ? undefined : onCancel}
            />

            <div className="anim-pop relative w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
                <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${isDanger ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                        }`}
                >
                    <AlertIcon className="h-7 w-7" />
                </div>

                <h3 className="mt-5 text-xl font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{message}</p>

                <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0 ${isDanger
                                ? 'bg-red-600 shadow-red-600/25 hover:bg-red-700'
                                : 'bg-blue-600 shadow-blue-600/25 hover:bg-blue-700'
                            }`}
                    >
                        {loading ? 'Please wait...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;