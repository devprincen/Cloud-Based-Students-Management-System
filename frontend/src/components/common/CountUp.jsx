// src/components/common/CountUp.jsx
// NEW FILE: shows a number that counts up from 0 to its real value (used inside StatCard).
// Text values (like "-") are shown as they are. Nothing animates if the system has "reduce motion" on.

import { useEffect, useState } from 'react';

function CountUp({ value, duration = 900 }) {
    const target = Number(value);
    const isNumber = Number.isFinite(target);
    const [display, setDisplay] = useState(0);

    useEffect(() => {
        if (!isNumber) return undefined;

        const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion || target === 0) {
            setDisplay(target);
            return undefined;
        }

        let frame;
        const start = performance.now();
        const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // starts fast, ends slow
            setDisplay(Math.round(target * eased));
            if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [target, duration, isNumber]);

    return <>{isNumber ? display : value}</>;
}

export default CountUp;