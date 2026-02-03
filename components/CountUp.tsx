import React, { useEffect, useState } from 'react';

interface CountUpProps {
    value: number;
    className?: string;
    duration?: number;
}

export const CountUp: React.FC<CountUpProps> = ({ value, className = '', duration = 1000 }) => {
    const [displayValue, setDisplayValue] = useState(value);

    useEffect(() => {
        let startTimestamp: number | null = null;
        const startValue = displayValue;
        const endValue = value;

        if (startValue === endValue) return;

        const step = (timestamp: number) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);

            // Easing function (easeOutExpo)
            const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

            const current = Math.floor(startValue + (endValue - startValue) * ease);
            setDisplayValue(current);

            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };

        window.requestAnimationFrame(step);
    }, [value, duration]);

    // If the difference is huge, we might want to jump or speed up, but simple easing is fine for now.
    return <span className={className}>{displayValue}</span>;
};
