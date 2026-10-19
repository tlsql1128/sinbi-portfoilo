import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { useI18n } from '../../i18n/LanguageProvider';
import './Calendar.css';
const WEEKDAYS = {
    ko: ['일', '월', '화', '수', '목', '금', '토'],
    en: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
};
function buildMonthCells(year, month) {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrev = new Date(year, month, 0).getDate();
    const cells = [];
    for (let i = firstDay - 1; i >= 0; i -= 1) {
        const day = daysInPrev - i;
        cells.push({
            day,
            inMonth: false,
            date: new Date(year, month - 1, day),
        });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
        cells.push({
            day,
            inMonth: true,
            date: new Date(year, month, day),
        });
    }
    const trailing = (7 - (cells.length % 7)) % 7;
    for (let day = 1; day <= trailing; day += 1) {
        cells.push({
            day,
            inMonth: false,
            date: new Date(year, month + 1, day),
        });
    }
    return cells;
}
function isSameDay(a, b) {
    return (a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate());
}
export default function Calendar() {
    const { language, t } = useI18n();
    const today = useMemo(() => new Date(), []);
    const [view, setView] = useState(() => ({
        year: today.getFullYear(),
        month: today.getMonth(),
    }));
    const cells = useMemo(() => buildMonthCells(view.year, view.month), [view.year, view.month]);
    const goPrev = () => {
        setView((prev) => {
            const date = new Date(prev.year, prev.month - 1, 1);
            return { year: date.getFullYear(), month: date.getMonth() };
        });
    };
    const goNext = () => {
        setView((prev) => {
            const date = new Date(prev.year, prev.month + 1, 1);
            return { year: date.getFullYear(), month: date.getMonth() };
        });
    };
    return (_jsxs("aside", { className: "kv-calendar", "aria-label": t('calLabel'), children: [_jsxs("div", { className: "kv-calendar__header", children: [_jsx("h2", { className: "kv-calendar__title", children: language === 'ko'
                            ? `${view.year}년 ${view.month + 1}월`
                            : new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(new Date(view.year, view.month, 1)) }), _jsxs("div", { className: "kv-calendar__nav", children: [_jsx("button", { type: "button", className: "kv-calendar__nav-btn", onClick: goPrev, "aria-label": t('calPrev'), children: "\u2039" }), _jsx("button", { type: "button", className: "kv-calendar__nav-btn", onClick: goNext, "aria-label": t('calNext'), children: "\u203A" })] })] }), _jsx("div", { className: "kv-calendar__weekdays", "aria-hidden": "true", children: WEEKDAYS[language].map((day, index) => (_jsx("span", { className: "kv-calendar__weekday", children: day }, `${language}-${index}`))) }), _jsx("div", { className: "kv-calendar__grid", role: "grid", children: cells.map((cell) => {
                    const isToday = isSameDay(cell.date, today);
                    return (_jsx("span", { className: [
                            'kv-calendar__day',
                            cell.inMonth ? 'is-current-month' : 'is-outside',
                            isToday ? 'is-today' : '',
                        ]
                            .filter(Boolean)
                            .join(' '), role: "gridcell", "aria-current": isToday ? 'date' : undefined, children: cell.day }, cell.date.toISOString()));
                }) })] }));
}
