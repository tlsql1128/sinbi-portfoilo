import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import aboutme from '../../assets/images/aboutme.webp';
import cheongyeonPin from '../../assets/images/cheongyeon.webp';
import poppiPin from '../../assets/images/poppi.webp';
import projectsFolder from '../../assets/images/projects.webp';
import sentinelPin from '../../assets/images/sentinelarospace.webp';
import washfactoryPin from '../../assets/images/washfactory.webp';
import { projects } from '../../data/projects';
import './LeftRail.css';
const openAbout = () => {
    /* ABOUT ME */
};
const SHOWCASE_IDS = ['cheongyeon', 'sentinel', 'poppi', 'washfactory'];
const SHOWCASE_INTERVAL = 4800;
const SHOWCASE_PINS = {
    cheongyeon: cheongyeonPin,
    sentinel: sentinelPin,
    poppi: poppiPin,
    washfactory: washfactoryPin,
};
const SHOWCASE_NOTES = {
    cheongyeon: '팀 프로젝트',
    sentinel: '웹사이트',
    poppi: '팀 프로젝트',
    washfactory: '랜딩 페이지',
};
const showcase = SHOWCASE_IDS.flatMap((id) => {
    const project = projects.find((item) => item.id === id);
    return project ? [project] : [];
});
export default function LeftRail({ onOpenProjects, onOpenProject }) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [leavingPin, setLeavingPin] = useState(null);
    const [leavingSheet, setLeavingSheet] = useState(null);
    const current = showcase[index];
    const pinSrc = current ? SHOWCASE_PINS[current.id] : '';
    const pinSrcRef = useRef(pinSrc);
    const shownRef = useRef({ project: current, number: index + 1 });
    useEffect(() => {
        if (!pinSrc || pinSrc === pinSrcRef.current)
            return;
        setLeavingPin(pinSrcRef.current);
        pinSrcRef.current = pinSrc;
        const timer = window.setTimeout(() => setLeavingPin(null), 520);
        return () => window.clearTimeout(timer);
    }, [pinSrc]);
    useEffect(() => {
        const previous = shownRef.current;
        if (!current || !previous.project || previous.project.id === current.id)
            return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            shownRef.current = { project: current, number: index + 1 };
            return;
        }
        const previousId = previous.project.id;
        setLeavingSheet({
            id: previousId,
            image: previous.project.image ?? '',
            name: previous.project.name,
            number: previous.number,
        });
        shownRef.current = { project: current, number: index + 1 };
        const timer = window.setTimeout(() => setLeavingSheet(null), 720);
        return () => window.clearTimeout(timer);
    }, [current, index]);
    useEffect(() => {
        if (paused || showcase.length < 2)
            return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
            return;
        const timer = window.setInterval(() => {
            setIndex((value) => (value + 1) % showcase.length);
        }, SHOWCASE_INTERVAL);
        return () => window.clearInterval(timer);
    }, [paused]);
    const openCurrent = () => {
        if (!current)
            return;
        onOpenProject(current.id);
    };
    return (_jsxs("aside", { className: "kv-side", "aria-label": "\uC120\uD0DD\uB41C \uC791\uC5C5", children: [_jsx("div", { className: "kv-snapshot-wrap", onMouseEnter: () => setPaused(true), onMouseLeave: () => setPaused(false), children: _jsxs("section", { className: `kv-snapshot${current ? ` is-${current.id}` : ''}`, children: [leavingPin ? (_jsx("img", { className: "kv-snapshot__pin is-leaving", src: leavingPin, alt: "", draggable: false })) : null, pinSrc ? _jsx("img", { className: "kv-snapshot__pin", src: pinSrc, alt: "", draggable: false }) : null, current ? (_jsxs("button", { type: "button", className: "kv-snapshot__stage", onClick: openCurrent, "aria-label": `${current.name} 프로젝트 열기`, children: [_jsx("span", { className: `kv-snapshot__slide${leavingSheet ? ' is-incoming' : ''}`, children: current.image ? (_jsx("img", { className: "kv-snapshot__shot", src: current.image, alt: "", draggable: false })) : null }), leavingSheet?.image ? (_jsx("span", { className: "kv-snapshot__slide is-leaving", children: _jsx("img", { className: "kv-snapshot__shot", src: leavingSheet.image, alt: "", draggable: false }) }, leavingSheet.id)) : null] })) : null, leavingSheet ? (_jsxs("p", { className: `kv-snapshot__note is-${leavingSheet.id} is-leaving`, children: [_jsxs("span", { className: "kv-snapshot__note-title", children: [String(leavingSheet.number).padStart(2, '0'), ". ", leavingSheet.name] }), _jsx("span", { className: "kv-snapshot__note-kind", children: SHOWCASE_NOTES[leavingSheet.id] })] })) : null, current ? (_jsxs("p", { className: `kv-snapshot__note is-${current.id}`, children: [_jsxs("span", { className: "kv-snapshot__note-title", children: [String(index + 1).padStart(2, '0'), ". ", current.name] }), _jsx("span", { className: "kv-snapshot__note-kind", children: SHOWCASE_NOTES[current.id] })] })) : null] }) }), _jsxs("div", { className: "kv-files", children: [_jsxs("button", { type: "button", className: "kv-file kv-file--projects", onClick: onOpenProjects, children: [_jsx("img", { src: projectsFolder, alt: "", draggable: false }), _jsx("span", { children: "PROJECTS" })] }), _jsxs("button", { type: "button", className: "kv-file kv-file--about", onClick: openAbout, children: [_jsx("img", { src: aboutme, alt: "", draggable: false }), _jsx("span", { children: "ABOUT ME" })] })] })] }));
}
