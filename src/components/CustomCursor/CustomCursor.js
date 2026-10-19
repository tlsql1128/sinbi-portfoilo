import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import './CustomCursor.css';
export default function CustomCursor({ visible, enabled }) {
    const [pos, setPos] = useState({ x: 0, y: 0 });
    const [ready, setReady] = useState(false);
    useEffect(() => {
        if (!enabled)
            return;
        const onMove = (e) => {
            setPos({ x: e.clientX, y: e.clientY });
            setReady(true);
        };
        window.addEventListener('mousemove', onMove, { passive: true });
        return () => window.removeEventListener('mousemove', onMove);
    }, [enabled]);
    if (!enabled || !ready)
        return null;
    return (_jsx("div", { className: `custom-cursor ${visible ? 'is-visible' : ''}`, style: {
            transform: `translate3d(${pos.x + 14}px, ${pos.y + 14}px, 0)`,
        }, "aria-hidden": "true", children: _jsx("span", { className: "custom-cursor__label", children: "OPEN \u2197" }) }));
}
