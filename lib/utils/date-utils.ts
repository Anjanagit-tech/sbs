import { format } from 'date-fns';

export const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString || dateString === '-' || dateString === 'null') return '-';

    try {
        let date: Date;

        // If it's a numeric string (timestamp), parse it directly
        if (/^\d+$/.test(dateString)) {
            date = new Date(parseInt(dateString));
        } else {
            // Force UTC interpretation if missing timezone indicator
            // ISO format like "2026-02-06T08:01:39" needs to be treated as UTC
            const hasTimezone = dateString.includes('Z') ||
                /[+-]\d{2}:?\d{2}$/.test(dateString) ||
                dateString.includes('GMT') ||
                dateString.includes('UTC');

            let dateStr = dateString;
            if (!hasTimezone) {
                if (dateString.includes('T')) {
                    dateStr = `${dateString}Z`; // Standard ISO UTC
                } else if (dateString.includes(':') || dateString.includes('-')) {
                    dateStr = `${dateString} UTC`;
                }
            }

            date = new Date(dateStr);
        }

        // Check if date is valid
        if (isNaN(date.getTime())) return dateString;

        // Exact Readability Format: 6 Feb 2026, 05:10 pm
        return format(date, "d MMM yyyy, hh:mm ") + format(date, "a").toLowerCase();
    } catch (error) {
        console.error('Error formatting date:', error);
        return dateString;
    }
};
