import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { translations } from '../i18n/translations';
import { useI18n } from '../i18n/LanguageProvider';
import './LanguageScreen.css';
function GlobeIcon() {
    return (_jsxs("svg", { className: "language-screen__globe", viewBox: "0 0 48 48", "aria-hidden": "true", children: [_jsx("circle", { cx: "24", cy: "24", r: "15", fill: "none", stroke: "currentColor", strokeWidth: "1" }), _jsx("ellipse", { cx: "24", cy: "24", rx: "6.5", ry: "15", fill: "none", stroke: "currentColor", strokeWidth: "1" }), _jsx("path", { d: "M9 24h30M11.5 17.5h25M11.5 30.5h25", fill: "none", stroke: "currentColor", strokeWidth: "1", strokeLinecap: "round" })] }));
}
function BackArrow() {
    return (_jsx("svg", { className: "language-screen__icon", viewBox: "0 0 16 16", "aria-hidden": "true", children: _jsx("path", { d: "M12.5 8H4M7.5 4.5 4 8l3.5 3.5", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round" }) }));
}
function CheckIcon() {
    return (_jsx("svg", { className: "language-screen__check", viewBox: "0 0 16 16", "aria-hidden": "true", children: _jsx("path", { d: "M3.5 8.2 6.4 11.1 12.5 4.8", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round" }) }));
}
function ForwardArrow() {
    return (_jsx("svg", { className: "language-screen__arrow", viewBox: "0 0 16 16", "aria-hidden": "true", children: _jsx("path", { d: "M4 8h8M9 4.5 12.5 8 9 11.5", fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round" }) }));
}
export default function LanguageScreen({ fadeIn = false, onBack, onContinue }) {
    const { language } = useI18n();
    const [selected, setSelected] = useState(language);
    const copy = translations[selected];
    return (_jsxs("section", { className: `language-screen${fadeIn ? ' is-entering' : ''}`, "aria-labelledby": "language-title", children: [_jsxs("button", { type: "button", className: "language-screen__back", onClick: onBack, children: [_jsx(BackArrow, {}), copy.languageBack] }), _jsxs("div", { className: "language-screen__body", children: [_jsx(GlobeIcon, {}), _jsx("h1", { id: "language-title", className: "language-screen__title", children: copy.languageTitle }), _jsx("p", { className: "language-screen__subtitle", children: "Select your preferred language" }), _jsx("div", { className: "language-screen__options", role: "radiogroup", "aria-labelledby": "language-title", children: ['ko', 'en'].map((option) => {
                            const isSelected = selected === option;
                            return (_jsxs("button", { type: "button", role: "radio", "aria-checked": isSelected, className: `language-screen__option${isSelected ? ' is-selected' : ''}`, onClick: () => setSelected(option), children: [option === 'ko' ? '한국어' : 'English', isSelected ? _jsx(CheckIcon, {}) : null] }, option));
                        }) }), _jsxs("button", { type: "button", className: "language-screen__continue", onClick: () => onContinue(selected), children: [copy.languageContinue, _jsx(ForwardArrow, {})] })] })] }));
}
