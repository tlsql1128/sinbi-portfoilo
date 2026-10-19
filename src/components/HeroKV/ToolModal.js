import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './ToolModal.css';
function ContactBody({ action }) {
    const phone = action.phone.trim();
    const email = action.email.trim();
    return (_jsxs(_Fragment, { children: [_jsxs("header", { className: "tool-modal__header", children: [_jsx("img", { className: "tool-modal__icon", src: action.icon, alt: "", draggable: false }), _jsx("div", { className: "tool-modal__heading", children: _jsx("h2", { id: "tool-modal-title", className: "tool-modal__name", children: action.title }) })] }), _jsx("p", { className: "tool-modal__description", children: action.description }), _jsxs("div", { className: "tool-modal__used", children: [_jsx("p", { className: "tool-modal__used-label", children: "CONTACT" }), _jsxs("div", { className: "tool-modal__rows", children: [_jsx(ContactRow, { label: "PHONE", value: phone, placeholder: "010-0000-0000" }), _jsx(ContactRow, { label: "EMAIL", value: email, placeholder: "example@email.com" }), _jsxs("div", { className: "tool-modal__kakao", children: [_jsxs("div", { className: "tool-modal__kakao-copy", children: [_jsx("span", { className: "tool-modal__kakao-label", children: "KAKAO" }), _jsx("span", { className: "tool-modal__kakao-title", children: "\uCE74\uCE74\uC624\uD1A1\uC73C\uB85C \uC5F0\uB77D\uD558\uAE30" }), _jsx("span", { className: "tool-modal__kakao-hint", children: "QR \uCF54\uB4DC\uB97C \uC2A4\uCE94\uD574\uC8FC\uC138\uC694" })] }), _jsx("img", { src: action.qr, alt: "\uCE74\uCE74\uC624\uD1A1 QR", draggable: false })] })] })] })] }));
}
function ContactRow({ label, value, placeholder, }) {
    const [copied, setCopied] = useState(false);
    const copyValue = async () => {
        if (!value)
            return;
        try {
            await navigator.clipboard.writeText(value);
        }
        catch {
            const area = document.createElement('textarea');
            area.value = value;
            area.setAttribute('readonly', '');
            area.style.position = 'fixed';
            area.style.left = '-9999px';
            document.body.appendChild(area);
            area.select();
            document.execCommand('copy');
            document.body.removeChild(area);
        }
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1200);
    };
    const content = (_jsxs(_Fragment, { children: [_jsx("span", { className: "tool-modal__row-label", children: label }), _jsx("span", { className: `tool-modal__row-value${value ? '' : ' is-placeholder'}`, children: copied ? '복사됨' : value || placeholder })] }));
    if (!value) {
        return _jsx("div", { className: "tool-modal__row", children: content });
    }
    return (_jsx("button", { type: "button", className: "tool-modal__row is-link", onClick: copyValue, children: content }));
}
function ResumeBody({ action }) {
    const file = (_jsxs(_Fragment, { children: [_jsxs("span", { className: "tool-modal__file-copy", children: [_jsx("span", { className: "tool-modal__file-label", children: "PDF" }), _jsx("span", { className: "tool-modal__file-name", children: action.fileName })] }), _jsx("span", { className: "tool-modal__file-open", "aria-hidden": "true", children: "\u2197" })] }));
    return (_jsxs(_Fragment, { children: [_jsxs("header", { className: "tool-modal__header", children: [_jsx("img", { className: "tool-modal__icon", src: action.icon, alt: "", draggable: false }), _jsx("div", { className: "tool-modal__heading", children: _jsx("h2", { id: "tool-modal-title", className: "tool-modal__name", children: action.title }) })] }), _jsx("p", { className: "tool-modal__description", children: action.description }), _jsxs("div", { className: "tool-modal__used", children: [_jsx("p", { className: "tool-modal__used-label", children: "RESUME FILE" }), action.resumeUrl ? (_jsx("a", { className: "tool-modal__file is-link", href: action.resumeUrl, target: "_blank", rel: "noopener noreferrer", children: file })) : (_jsx("div", { className: "tool-modal__file", children: file }))] })] }));
}
function ToolBody({ tool }) {
    return (_jsxs(_Fragment, { children: [_jsxs("header", { className: "tool-modal__header", children: [_jsx("img", { className: "tool-modal__icon", src: tool.icon, alt: "", draggable: false }), _jsxs("div", { className: "tool-modal__heading", children: [_jsx("h2", { id: "tool-modal-title", className: "tool-modal__name", children: tool.name }), _jsx("p", { className: "tool-modal__category", children: tool.category })] })] }), _jsx("p", { className: "tool-modal__description", children: tool.description }), _jsxs("div", { className: "tool-modal__used", children: [_jsx("p", { className: "tool-modal__used-label", children: "USED FOR" }), _jsx("ul", { className: "tool-modal__tags", children: tool.tags.map((tag) => (_jsx("li", { className: "tool-modal__tag", children: tag }, tag))) })] })] }));
}
export default function ToolModal({ origin, isClosing, onClose, onCloseComplete, tool, action, onPrev, onNext, }) {
    const windowRef = useRef(null);
    const [from, setFrom] = useState({ x: 0, y: 0 });
    const [ready, setReady] = useState(false);
    const [visible, setVisible] = useState(false);
    const contentKey = tool?.id ?? action?.id ?? 'modal';
    useLayoutEffect(() => {
        const el = windowRef.current;
        if (!el)
            return;
        const parent = el.offsetParent;
        const parentRect = parent?.getBoundingClientRect();
        const centerX = (parentRect?.left ?? 0) + el.offsetLeft + el.offsetWidth / 2;
        const centerY = (parentRect?.top ?? 0) + el.offsetTop + el.offsetHeight / 2;
        setFrom({
            x: origin.x - centerX,
            y: origin.y - centerY,
        });
        setReady(true);
    }, [origin.x, origin.y]);
    useEffect(() => {
        if (!ready)
            return;
        const id = window.requestAnimationFrame(() => setVisible(true));
        return () => window.cancelAnimationFrame(id);
    }, [ready]);
    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === 'Escape')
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
        const onEnd = (event) => {
            if (event.target === el && event.animationName === 'tool-modal-out')
                finish();
        };
        el.addEventListener('animationend', onEnd);
        const fallback = window.setTimeout(finish, 680);
        return () => {
            el.removeEventListener('animationend', onEnd);
            window.clearTimeout(fallback);
        };
    }, [isClosing, onCloseComplete]);
    let body = null;
    if (tool)
        body = _jsx(ToolBody, { tool: tool });
    else if (action?.id === 'contact')
        body = _jsx(ContactBody, { action: action });
    else if (action?.id === 'resume')
        body = _jsx(ResumeBody, { action: action });
    return (_jsxs("div", { className: [
            'tool-modal',
            visible && !isClosing ? 'is-open' : '',
            isClosing ? 'is-closing' : '',
        ]
            .filter(Boolean)
            .join(' '), children: [_jsx("div", { className: "tool-modal__backdrop", "aria-hidden": "true" }), _jsxs("div", { ref: windowRef, className: "tool-modal__window", role: "dialog", "aria-modal": "true", "aria-labelledby": "tool-modal-title", style: {
                    '--from-x': `${from.x}px`,
                    '--from-y': `${from.y}px`,
                }, children: [_jsxs("div", { className: "tool-modal__controls", children: [_jsx("button", { type: "button", className: "tool-modal__control tool-modal__control--close", "aria-label": "\uB2EB\uAE30", onClick: onClose }), onPrev && onNext ? (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", className: "tool-modal__control tool-modal__control--prev", "aria-label": "\uC774\uC804 \uD234", onClick: onPrev }), _jsx("button", { type: "button", className: "tool-modal__control tool-modal__control--next", "aria-label": "\uB2E4\uC74C \uD234", onClick: onNext })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { className: "tool-modal__control tool-modal__control--prev" }), _jsx("span", { className: "tool-modal__control tool-modal__control--next" })] }))] }), _jsx("div", { className: "tool-modal__content", children: body }, contentKey)] })] }));
}
