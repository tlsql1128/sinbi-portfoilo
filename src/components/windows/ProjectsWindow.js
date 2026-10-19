import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import './windows.css';
const PROJECTS = [
    { id: '01', title: '몽땅' },
    { id: '02', title: '청연' },
    { id: '03', title: 'Sentinel Aerospace' },
];
export default function ProjectsWindow() {
    return (_jsx("div", { className: "win-projects", children: _jsx("ul", { className: "win-projects__list", children: PROJECTS.map((project) => (_jsxs("li", { className: "win-projects__item", children: [_jsx("div", { className: "win-projects__thumb placeholder-block" }), _jsxs("div", { className: "win-projects__meta", children: [_jsxs("span", { className: "win-projects__id", children: ["PROJECT ", project.id] }), _jsx("span", { className: "win-projects__title", children: project.title })] })] }, project.id))) }) }));
}
