import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Battery, BatteryCharging, BatteryFull, BatteryLow, BatteryMedium, Cable, Signal, SlidersHorizontal, Wifi, WifiOff, } from 'lucide-react';
import { useI18n } from '../../i18n/LanguageProvider';
import { networkKind, useBatteryStatus, useNetworkStatus, } from './useDeviceStatus';
import './PortfolioTheme.css';
function applyPortfolioTheme(dark, bgEffect, brightness) {
    const root = document.documentElement;
    root.dataset.theme = dark ? 'dark' : 'light';
    root.dataset.bgEffect = bgEffect ? 'on' : 'off';
    root.style.setProperty('--kv-brightness', String(brightness));
}
function BatteryIcon({ level, charging }) {
    if (level == null)
        return _jsx(Battery, { strokeWidth: 1.75 });
    if (charging)
        return _jsx(BatteryCharging, { strokeWidth: 1.75 });
    if (level <= 0.2)
        return _jsx(BatteryLow, { strokeWidth: 1.75 });
    if (level <= 0.55)
        return _jsx(BatteryMedium, { strokeWidth: 1.75 });
    return _jsx(BatteryFull, { strokeWidth: 1.75 });
}
function NetworkIcon({ online, type }) {
    if (!online || type === 'none')
        return _jsx(WifiOff, { strokeWidth: 1.75 });
    if (type === 'cellular')
        return _jsx(Signal, { strokeWidth: 1.75 });
    if (type === 'ethernet')
        return _jsx(Cable, { strokeWidth: 1.75 });
    return _jsx(Wifi, { strokeWidth: 1.75 });
}
function Switch({ pressed, label, onClick, }) {
    return (_jsx("button", { type: "button", className: `menu-bar__switch${pressed ? ' is-on' : ''}`, role: "switch", "aria-checked": pressed, "aria-label": label, onClick: onClick, children: _jsx("span", {}) }));
}
export default function StatusCluster({ openId, baseId, clockLabel, clockDateTime, popoverRef, onToggle, }) {
    const { t } = useI18n();
    const network = useNetworkStatus();
    const battery = useBatteryStatus();
    const netKey = {
        offline: 'netOffline',
        wifi: 'netWifi',
        cellular: 'netCellular',
        ethernet: 'netEthernet',
        online: 'netOnline',
    }[networkKind(network)];
    const netSummary = t(netKey);
    const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
    const [bgEffect, setBgEffect] = useState(() => document.documentElement.dataset.bgEffect === 'on');
    const [brightness, setBrightness] = useState(() => {
        const value = Number(document.documentElement.style.getPropertyValue('--kv-brightness'));
        return Number.isFinite(value) && value >= 0.5 && value <= 1 ? value : 1;
    });
    useEffect(() => {
        applyPortfolioTheme(dark, bgEffect, brightness);
    }, [dark, bgEffect, brightness]);
    const percent = battery.supported && battery.level != null ? Math.round(battery.level * 100) : null;
    const renderPopover = (id, label, content) => openId === id ? (_jsx("div", { ref: popoverRef, id: `${baseId}-${id}`, className: "menu-bar__popover", role: "dialog", "aria-label": label, tabIndex: -1, children: content })) : null;
    return (_jsxs("div", { className: "menu-bar__right", children: [_jsxs("div", { className: "menu-bar__slot menu-bar__slot--end", children: [_jsx("button", { type: "button", className: "menu-bar__icon-btn", "aria-label": "Wi-Fi", "aria-haspopup": "dialog", "aria-expanded": openId === 'wifi', "aria-controls": `${baseId}-wifi`, onClick: () => onToggle('wifi'), children: _jsx(NetworkIcon, { online: network.online, type: network.type }) }), renderPopover('wifi', 'Wi-Fi', _jsxs(_Fragment, { children: [_jsx("p", { className: "menu-bar__popover-title", children: "Wi-Fi" }), _jsx("p", { className: "menu-bar__note", children: netSummary }), _jsx("p", { className: "menu-bar__note", children: t('netDetail') })] }))] }), _jsxs("div", { className: "menu-bar__slot menu-bar__slot--end", children: [_jsxs("button", { type: "button", className: "menu-bar__icon-btn", "aria-label": percent != null ? `${t('batteryTitle')} ${percent}%` : t('batteryTitle'), "aria-haspopup": "dialog", "aria-expanded": openId === 'battery', "aria-controls": `${baseId}-battery`, onClick: () => onToggle('battery'), children: [_jsx(BatteryIcon, { level: battery.level, charging: battery.charging }), percent != null ? _jsxs("span", { className: "menu-bar__battery-level", children: [percent, "%"] }) : null] }), renderPopover('battery', t('batteryTitle'), _jsxs(_Fragment, { children: [_jsx("p", { className: "menu-bar__popover-title", children: t('batteryTitle') }), battery.supported && percent != null ? (_jsxs("p", { className: "menu-bar__note", children: [percent, "% \u00B7 ", battery.charging ? t('batteryCharging') : t('batteryUsing')] })) : (_jsx("p", { className: "menu-bar__note", children: t('batteryUnknown') }))] }))] }), _jsxs("div", { className: "menu-bar__slot menu-bar__slot--end", children: [_jsx("button", { type: "button", className: "menu-bar__icon-btn", "aria-label": t('controlTitle'), "aria-haspopup": "dialog", "aria-expanded": openId === 'control', "aria-controls": `${baseId}-control`, onClick: () => onToggle('control'), children: _jsx(SlidersHorizontal, { strokeWidth: 1.75 }) }), renderPopover('control', t('controlTitle'), _jsxs(_Fragment, { children: [_jsx("p", { className: "menu-bar__popover-title", children: t('controlTitle') }), _jsxs("div", { className: "menu-bar__row", children: [_jsx("span", { children: "Wi-Fi" }), _jsx("span", { className: "menu-bar__row-value", children: netSummary.replace(/\.$/, '') })] }), _jsxs("div", { className: "menu-bar__row", children: [_jsx("span", { children: t('controlDark') }), _jsx(Switch, { pressed: dark, label: t('controlDark'), onClick: () => setDark((value) => !value) })] }), _jsxs("div", { className: "menu-bar__row", children: [_jsx("span", { children: t('controlBg') }), _jsx(Switch, { pressed: bgEffect, label: t('controlBg'), onClick: () => setBgEffect((value) => !value) })] }), _jsxs("label", { className: "menu-bar__slider", children: [_jsx("span", { children: t('controlBrightness') }), _jsx("input", { type: "range", min: 50, max: 100, step: 1, value: Math.round(brightness * 100), "aria-valuemin": 50, "aria-valuemax": 100, "aria-valuenow": Math.round(brightness * 100), onChange: (event) => setBrightness(Number(event.target.value) / 100) })] }), _jsx("p", { className: "menu-bar__note", children: t('controlNote') })] }))] }), _jsx("time", { className: "menu-bar__clock", dateTime: clockDateTime, "aria-live": "polite", children: clockLabel })] }));
}
