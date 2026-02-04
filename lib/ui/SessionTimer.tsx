'use client';

import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface SessionTimerProps {
    expiryTime: number | null;
}

export function SessionTimer({ expiryTime }: SessionTimerProps) {
    const [timeLeft, setTimeLeft] = useState<string>('');
    const [isCritical, setIsCritical] = useState(false);

    useEffect(() => {
        if (!expiryTime) return;

        const updateTimer = () => {
            const now = Date.now();
            const diff = expiryTime - now;

            if (diff <= 0) {
                setTimeLeft('00h 00m 00s');
                return;
            }

            const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const minutes = Math.floor((diff / (1000 * 60)) % 60);
            const seconds = Math.floor((diff / 1000) % 60);

            // Format with padding
            const h = hours > 0 ? `${hours}h ` : '';
            const m = `${minutes.toString().padStart(2, '0')}m`;
            const s = `${seconds.toString().padStart(2, '0')}s`;

            setTimeLeft(`${h}${m} ${s}`);

            // Critical state if less than 5 minutes
            setIsCritical(diff < 5 * 60 * 1000);
        };

        // Initial call
        updateTimer();

        // Update every second
        const interval = setInterval(updateTimer, 1000);

        return () => clearInterval(interval);
    }, [expiryTime]);

    if (!expiryTime) return null;

    return (
        <div className={`
            flex items-center gap-2 px-4 py-2 rounded-full border
            ${isCritical
                ? 'bg-red-50 border-red-200 text-red-600'
                : 'bg-blue-50 border-blue-200 text-blue-700'}
            transition-colors duration-300
        `}>
            <Clock className="w-4 h-4" />
            <span className="font-mono font-medium text-sm tabular-nums">
                {timeLeft}
            </span>
        </div>
    );
}
