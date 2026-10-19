import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import './Widgets.css';
import { describeWeather, fetchWeather, formatHour, formatTemp, locationHourKey, upcomingHours, } from './weather';
function WeatherIcon({ kind }) {
    if (kind === 'cloud' || kind === 'fog') {
        return (_jsxs("svg", { className: "kv-weather__icon", viewBox: "0 0 16 16", "aria-hidden": "true", children: [_jsx("path", { fill: "currentColor", d: "M5.2 12.2h6.1a2.4 2.4 0 0 0 .2-4.8 3.2 3.2 0 0 0-6.1-.7 2.2 2.2 0 0 0-.2 5.5Z" }), kind === 'fog' ? (_jsx("path", { stroke: "currentColor", strokeWidth: "1", strokeLinecap: "round", d: "M4 13.4h8" })) : null] }));
    }
    if (kind === 'partly') {
        return (_jsxs("svg", { className: "kv-weather__icon", viewBox: "0 0 16 16", "aria-hidden": "true", children: [_jsx("circle", { cx: "6.2", cy: "5.4", r: "2.1", fill: "currentColor" }), _jsx("path", { fill: "currentColor", d: "M6.4 13h5.4a2.1 2.1 0 0 0 .2-4.2 2.7 2.7 0 0 0-5.2-.4 1.9 1.9 0 0 0-.4 4.6Z" })] }));
    }
    if (kind === 'rain' || kind === 'storm') {
        return (_jsxs("svg", { className: "kv-weather__icon", viewBox: "0 0 16 16", "aria-hidden": "true", children: [_jsx("path", { fill: "currentColor", d: "M4.8 9.2h6.4a2.3 2.3 0 0 0 .2-4.6 3 3 0 0 0-5.8-.6 2.1 2.1 0 0 0-.8 5.2Z" }), _jsx("path", { stroke: "currentColor", strokeWidth: "1.1", strokeLinecap: "round", d: kind === 'storm' ? 'M8 10.2 6.8 13' : 'M6.2 10.6 5.4 13M9.4 10.6 8.6 13' })] }));
    }
    if (kind === 'snow') {
        return (_jsxs("svg", { className: "kv-weather__icon", viewBox: "0 0 16 16", "aria-hidden": "true", children: [_jsx("path", { fill: "currentColor", d: "M4.8 8.4h6.4a2.3 2.3 0 0 0 .2-4.6 3 3 0 0 0-5.8-.6 2.1 2.1 0 0 0-.8 5.2Z" }), _jsx("path", { stroke: "currentColor", strokeWidth: "1", strokeLinecap: "round", d: "M6 10.4v2.4M8 10.2v2.8M10 10.4v2.4" })] }));
    }
    return (_jsxs("svg", { className: "kv-weather__icon", viewBox: "0 0 16 16", "aria-hidden": "true", children: [_jsx("circle", { cx: "8", cy: "8", r: "3.2", fill: "currentColor" }), _jsx("g", { stroke: "currentColor", strokeWidth: "1.2", strokeLinecap: "round", children: _jsx("path", { d: "M8 1.4v1.8M8 12.8v1.8M1.4 8h1.8M12.8 8h1.8M3.2 3.2l1.3 1.3M11.5 11.5l1.3 1.3M3.2 12.8l1.3-1.3M11.5 4.5l1.3-1.3" }) })] }));
}
export default function WeatherWidget() {
    const [status, setStatus] = useState('loading');
    const [weather, setWeather] = useState(null);
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        if (!navigator.geolocation) {
            setStatus('denied');
            return;
        }
        let cancelled = false;
        let timer = 0;
        let fetching = false;
        let coords = null;
        let offsetSeconds = 0;
        let loadedHour = '';
        const load = async () => {
            if (!coords || fetching)
                return;
            fetching = true;
            try {
                const next = await fetchWeather(coords.latitude, coords.longitude);
                if (cancelled)
                    return;
                offsetSeconds = next.utcOffsetSeconds;
                loadedHour = locationHourKey(offsetSeconds);
                setWeather(next);
                setStatus('ready');
            }
            catch {
                if (!cancelled && !loadedHour)
                    setStatus('error');
            }
            finally {
                fetching = false;
            }
        };
        navigator.geolocation.getCurrentPosition((position) => {
            if (cancelled)
                return;
            coords = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
            };
            void load();
            timer = window.setInterval(() => {
                const current = Date.now();
                setNow(current);
                if (!loadedHour)
                    return;
                if (locationHourKey(offsetSeconds, current) === loadedHour)
                    return;
                void load();
            }, 60_000);
        }, () => {
            if (!cancelled)
                setStatus('denied');
        }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 });
        return () => {
            cancelled = true;
            window.clearInterval(timer);
        };
    }, []);
    if (status !== 'ready' || !weather) {
        const message = status === 'denied'
            ? '위치 권한이 필요합니다'
            : status === 'error'
                ? '날씨를 불러오지 못했습니다'
                : '위치 확인 중';
        return (_jsx("section", { className: "kv-weather is-idle", "aria-label": "\uB0A0\uC528", children: _jsx("p", { className: "kv-weather__message", children: message }) }));
    }
    const current = describeWeather(weather.code);
    const hours = upcomingHours(weather.hours, weather.utcOffsetSeconds, now);
    return (_jsxs("section", { className: "kv-weather", "aria-label": "\uB0A0\uC528", children: [_jsxs("div", { className: "kv-weather__top", children: [_jsxs("div", { className: "kv-weather__main", children: [_jsx("p", { className: "kv-weather__place", children: weather.place }), _jsx("p", { className: "kv-weather__temp", children: formatTemp(weather.temp) })] }), _jsxs("div", { className: "kv-weather__side", children: [_jsxs("p", { className: "kv-weather__range", children: ["H ", formatTemp(weather.high), "\u00A0\u00A0L ", formatTemp(weather.low)] }), _jsxs("p", { className: "kv-weather__status", children: [_jsx(WeatherIcon, { kind: current.kind }), _jsx("span", { children: current.label })] })] })] }), _jsx("div", { className: "kv-weather__hours", children: hours.map((hour) => {
                    const detail = describeWeather(hour.code);
                    return (_jsxs("div", { className: "kv-weather__hour", children: [_jsx("span", { children: formatHour(hour.time) }), _jsx(WeatherIcon, { kind: detail.kind }), _jsx("span", { children: formatTemp(hour.temp) })] }, hour.time));
                }) })] }));
}
