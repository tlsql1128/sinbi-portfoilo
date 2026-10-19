import { useEffect, useState } from 'react';
const SEOUL = 'Asia/Seoul';
function part(parts, type) {
    return parts.find((item) => item.type === type)?.value ?? '';
}
export function formatMenuClock(date) {
    const parts = new Intl.DateTimeFormat('ko-KR', {
        timeZone: SEOUL,
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).formatToParts(date);
    const hour = part(parts, 'hour').replace(/\D/g, '').padStart(2, '0');
    const minute = part(parts, 'minute').replace(/\D/g, '').padStart(2, '0');
    const weekday = part(parts, 'weekday').replace('요일', '');
    return {
        label: `${part(parts, 'month')}월 ${part(parts, 'day')}일 (${weekday}) ${hour}:${minute}`,
        dateTime: `${part(parts, 'year')}-${part(parts, 'month').padStart(2, '0')}-${part(parts, 'day').padStart(2, '0')}T${hour}:${minute}`,
    };
}
export function useSeoulClock() {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const tick = () => setNow(new Date());
        tick();
        const msToNextMinute = 60_000 - (Date.now() % 60_000) + 50;
        let intervalId = 0;
        const timeoutId = window.setTimeout(() => {
            tick();
            intervalId = window.setInterval(tick, 60_000);
        }, msToNextMinute);
        return () => {
            window.clearTimeout(timeoutId);
            if (intervalId)
                window.clearInterval(intervalId);
        };
    }, []);
    return now;
}
