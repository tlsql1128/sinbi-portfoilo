import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from 'react';
import './Window.css';
export default function Window({ title, size, offset, isClosing, onClose, onCloseComplete, children, }) {
    const windowRef = useRef(null);
    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === 'Escape')
                onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [onClose]);
    useEffect(() => {
        const el = windowRef.current;
        if (!el || !isClosing)
            return;
        let done = false;
        const finish = () => {
            if (done)
                return;
            done = true;
            onCloseComplete();
        };
        const onEnd = (e) => {
            if (e.target === el)
                finish();
        };
        el.addEventListener('animationend', onEnd);
        const fallback = window.setTimeout(finish, 320);
        return () => {
            el.removeEventListener('animationend', onEnd);
            window.clearTimeout(fallback);
        };
    }, [isClosing, onCloseComplete]);
    return (_jsxs("div", { ref: windowRef, className: [
            'os-window',
            `os-window--${size}`,
            isClosing ? 'is-closing' : 'is-opening',
        ].join(' '), style: {
            '--window-offset-x': `${offset.x}px`,
            '--window-offset-y': `${offset.y}px`,
        }, role: "dialog", "aria-modal": "true", "aria-labelledby": "os-window-title", "data-draggable-root": true, children: [_jsxs("div", { className: "os-window__titlebar", "data-drag-handle": true, children: [_jsxs("div", { className: "os-window__controls", children: [_jsx("button", { type: "button", className: "os-window__control os-window__control--close", "aria-label": "\uCC3D \uB2EB\uAE30", onClick: onClose }), _jsx("span", { className: "os-window__control", "aria-hidden": "true" }), _jsx("span", { className: "os-window__control", "aria-hidden": "true" })] }), _jsx("h2", { id: "os-window-title", className: "os-window__title", children: title }), _jsx("div", { className: "os-window__titlebar-spacer", "aria-hidden": "true" })] }), _jsx("div", { className: "os-window__content", children: children })] }));
}
