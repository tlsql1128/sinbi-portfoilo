import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import './windows.css';
const SECTIONS = ['PROFILE', 'EDUCATION', 'EXPERIENCE', 'SKILLS'];
export default function AboutWindow() {
    return (_jsx("div", { className: "win-about", children: _jsx("div", { className: "win-about__grid", children: SECTIONS.map((section) => (_jsxs("section", { className: "win-about__block", children: [_jsx("h3", { className: "win-about__label", children: section }), _jsx("div", { className: "win-about__placeholder placeholder-block" })] }, section))) }) }));
}
