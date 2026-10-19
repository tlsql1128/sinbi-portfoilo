import { useEffect, useState } from 'react';
function readConnection() {
    const nav = navigator;
    return nav.connection ?? nav.mozConnection ?? nav.webkitConnection ?? null;
}
export function useNetworkStatus() {
    const [status, setStatus] = useState({ online: true, type: null });
    useEffect(() => {
        const connection = readConnection();
        const sync = () => {
            setStatus({
                online: navigator.onLine,
                type: typeof connection?.type === 'string' ? connection.type : null,
            });
        };
        sync();
        window.addEventListener('online', sync);
        window.addEventListener('offline', sync);
        connection?.addEventListener('change', sync);
        return () => {
            window.removeEventListener('online', sync);
            window.removeEventListener('offline', sync);
            connection?.removeEventListener('change', sync);
        };
    }, []);
    return status;
}
export function networkKind(status) {
    if (!status.online || status.type === 'none')
        return 'offline';
    if (status.type === 'wifi')
        return 'wifi';
    if (status.type === 'cellular')
        return 'cellular';
    if (status.type === 'ethernet')
        return 'ethernet';
    return 'online';
}
export function useBatteryStatus() {
    const [status, setStatus] = useState({
        supported: false,
        level: null,
        charging: null,
    });
    useEffect(() => {
        const nav = navigator;
        if (!nav.getBattery)
            return;
        let manager = null;
        let cancelled = false;
        const sync = () => {
            if (!manager || cancelled)
                return;
            const level = Number(manager.level);
            setStatus({
                supported: Number.isFinite(level),
                level: Number.isFinite(level) ? level : null,
                charging: Boolean(manager.charging),
            });
        };
        nav
            .getBattery()
            .then((result) => {
            if (cancelled)
                return;
            manager = result;
            sync();
            result.addEventListener('levelchange', sync);
            result.addEventListener('chargingchange', sync);
        })
            .catch(() => {
            if (!cancelled) {
                setStatus({ supported: false, level: null, charging: null });
            }
        });
        return () => {
            cancelled = true;
            manager?.removeEventListener('levelchange', sync);
            manager?.removeEventListener('chargingchange', sync);
        };
    }, []);
    return status;
}
