import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from 'react';
import { welcomeGlyphs } from './welcomeGlyphs';
import './WelcomeScreen.css';
const WRITE_MS = 3400;
const REDUCED_MS = 900;
export default function WelcomeScreen({ onDone }) {
    useEffect(() => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const timer = window.setTimeout(onDone, reduce ? REDUCED_MS : WRITE_MS);
        return () => window.clearTimeout(timer);
    }, [onDone]);
    return (_jsx("section", { className: "welcome-screen", "aria-label": "welcome", children: _jsxs("svg", { className: "welcome-screen__svg", viewBox: welcomeGlyphs.viewBox, "aria-hidden": "true", children: [_jsx("defs", { children: welcomeGlyphs.letters.map((letter, index) => (_jsx("mask", { id: `welcome-pen-${index}`, maskUnits: "userSpaceOnUse", maskContentUnits: "userSpaceOnUse", x: welcomeGlyphs.mask.x, y: welcomeGlyphs.mask.y, width: welcomeGlyphs.mask.w, height: welcomeGlyphs.mask.h, children: _jsx("path", { className: "welcome-pen", d: letter.pen, strokeWidth: letter.width, style: {
                                ['--pen-length']: letter.length,
                                ['--pen-duration']: `${letter.duration}s`,
                                ['--pen-delay']: `${letter.delay}s`,
                            } }) }, index))) }), welcomeGlyphs.letters.map((letter, index) => (_jsx("path", { d: letter.outline, fill: "#ffffff", mask: `url(#welcome-pen-${index})` }, index)))] }) }));
}
