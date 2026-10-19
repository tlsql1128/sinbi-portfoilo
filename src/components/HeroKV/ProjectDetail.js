import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {} from '../../data/projects';
import './ProjectDetail.css';
function pad(index) {
    return String(index).padStart(2, '0');
}
function ArrowLeft() {
    return (_jsxs("svg", { className: "case-back__icon", viewBox: "0 0 24 24", "aria-hidden": "true", children: [_jsx("path", { d: "M19 12H5", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }), _jsx("path", { d: "m12 19-7-7 7-7", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" })] }));
}
function BackNav({ onBack }) {
    const anchorRef = useRef(null);
    const [floating, setFloating] = useState(false);
    useEffect(() => {
        const anchor = anchorRef.current;
        if (!anchor)
            return;
        const root = anchor.closest('.projects-window__main');
        const observer = new IntersectionObserver(([entry]) => setFloating(!entry.isIntersecting), { root: root instanceof HTMLElement ? root : null, threshold: 0 });
        observer.observe(anchor);
        return () => observer.disconnect();
    }, []);
    return (_jsxs(_Fragment, { children: [_jsx("span", { ref: anchorRef, className: "case-back-sentinel", "aria-hidden": "true" }), _jsxs("button", { type: "button", className: `case-back-float${floating ? ' is-visible' : ''}`, onClick: onBack, "aria-hidden": !floating, tabIndex: floating ? 0 : -1, children: [_jsx(ArrowLeft, {}), "PROJECTS"] })] }));
}
function ArrowUpRight({ className = 'project-hero-mockup__live-icon' }) {
    return (_jsxs("svg", { className: className, viewBox: "0 0 24 24", "aria-hidden": "true", children: [_jsx("path", { d: "M7 17 17 7", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round" }), _jsx("path", { d: "M7 7h10v10", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round" })] }));
}
function Placeholder({ label = 'IMAGE PLACEHOLDER', src, ratio = '16 / 9', }) {
    if (src) {
        return _jsx("img", { className: "case-visual", src: src, alt: "", draggable: false, style: { aspectRatio: ratio } });
    }
    return (_jsx("div", { className: "case-placeholder", style: { aspectRatio: ratio }, children: label }));
}
function AccentLine({ text, accent }) {
    if (!accent || !text.includes(accent))
        return text;
    const [before, after] = text.split(accent);
    return (_jsxs(_Fragment, { children: [before, _jsx("em", { children: accent }), after] }));
}
function AccentText({ text, accent }) {
    const lines = text.split('\n');
    return lines.map((line, index) => (_jsxs("span", { children: [index > 0 ? _jsx("br", {}) : null, _jsx(AccentLine, { text: line, accent: accent })] }, `${index}-${line}`)));
}
function SectionHeading({ index, title, inline = false }) {
    return (_jsxs("header", { className: `case-section__heading${inline ? ' is-inline' : ''}`, children: [_jsx("span", { children: pad(index) }), _jsx("h3", { children: title })] }));
}
const deviceOrder = ['desktop', 'tablet', 'mobile'];
function ScreenLightbox({ src, alt, onClose }) {
    useEffect(() => {
        const previousBody = document.body.style.overflow;
        const main = document.querySelector('.projects-window__main');
        const previousMain = main instanceof HTMLElement ? main.style.overflow : '';
        document.body.style.overflow = 'hidden';
        if (main instanceof HTMLElement)
            main.style.overflow = 'hidden';
        const onKey = (event) => {
            if (event.key !== 'Escape')
                return;
            event.preventDefault();
            event.stopImmediatePropagation();
            onClose();
        };
        window.addEventListener('keydown', onKey, true);
        return () => {
            document.body.style.overflow = previousBody;
            if (main instanceof HTMLElement)
                main.style.overflow = previousMain;
            window.removeEventListener('keydown', onKey, true);
        };
    }, [onClose]);
    return createPortal(_jsxs("div", { className: "case-lightbox", onClick: onClose, role: "presentation", children: [_jsx("button", { type: "button", className: "case-lightbox__close", "aria-label": "\uB2EB\uAE30", onClick: onClose, children: "\u00D7" }), _jsx("div", { className: "case-lightbox__frame", onClick: (event) => event.stopPropagation(), children: _jsx("img", { src: src, alt: alt, draggable: false }) })] }), document.body);
}
function ScreenGallery({ index, title, section, }) {
    const [active, setActive] = useState(null);
    const screens = (section.items ??
        (section.groups ?? []).flatMap((group, groupIndex) => group.images.map((image, imageIndex) => ({
            id: `${group.label}-${groupIndex}-${imageIndex}`,
            title: group.label,
            image,
            objectPosition: undefined,
        })))).filter((screen) => Boolean(screen.image));
    const columns = Math.min(Math.max(screens.length, 1), 5);
    if (screens.length === 0)
        return null;
    return (_jsxs("section", { className: "case-section", children: [_jsx(SectionHeading, { inline: true, index: index, title: title }), _jsx("div", { className: "case-gallery", style: { ['--cols']: columns }, children: screens.map((screen, screenIndex) => (_jsxs("article", { className: "case-gallery__item", children: [_jsxs("p", { children: [pad(screenIndex + 1), ". ", screen.title] }), screen.image ? (_jsx("button", { type: "button", className: `case-gallery__shot${screen.objectPosition ? ' is-slice' : ''}`, onClick: () => setActive({ src: screen.image, alt: screen.title }), children: _jsx("img", { src: screen.image, alt: screen.title, draggable: false, style: screen.objectPosition ? { objectPosition: screen.objectPosition } : undefined }) })) : (_jsxs("div", { className: "case-gallery__placeholder", children: [_jsx("span", { children: "SCREEN" }), _jsx("strong", { children: pad(screenIndex + 1) })] }))] }, screen.id))) }), active ? _jsx(ScreenLightbox, { src: active.src, alt: active.alt, onClose: () => setActive(null) }) : null] }));
}
function OverviewPanel({ index, headline, highlight, description, features, stacked = false, }) {
    const points = features.slice(0, 3);
    const columns = stacked ? 1 : Math.min(points.length, 3);
    return (_jsxs("section", { className: "case-section case-overview", children: [_jsx(SectionHeading, { index: index, title: "OVERVIEW" }), headline ? (_jsx("p", { className: "case-overview__message", children: _jsx(AccentText, { text: headline, accent: highlight }) })) : null, description ? _jsx("p", { className: "case-overview__body", children: description }) : null, points.length > 0 ? (_jsx("div", { className: "overview-points", style: { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }, children: points.map((point, pointIndex) => (_jsxs("article", { className: "overview-card", children: [_jsx("h4", { children: point.title }), point.text ? _jsx("p", { children: point.text }) : null, _jsx("span", { "aria-hidden": "true", children: pad(pointIndex + 1) })] }, point.title))) })) : null] }));
}
function SectionBlock({ index, section, summary, }) {
    if (section.type === 'overview') {
        return (_jsx(OverviewPanel, { index: index, headline: section.keyMessage, highlight: section.highlight, description: section.description || summary, features: (section.keyPoints ?? []).map((point) => ({ title: point.title, text: point.text })) }));
    }
    if (section.type === 'challenge') {
        return (_jsxs("section", { className: "case-section", children: [_jsx(SectionHeading, { index: index, title: section.title ?? 'CHALLENGE' }), _jsx("p", { className: "case-lead", children: section.description }), section.items && section.items.length > 0 ? (_jsx("ul", { className: "case-list", children: section.items.map((item) => (_jsx("li", { children: item }, item))) })) : null] }));
    }
    if (section.type === 'goal' || section.type === 'solution')
        return null;
    if (section.type === 'designPoint') {
        return (_jsxs("section", { className: "case-section", children: [_jsx(SectionHeading, { index: index, title: section.title ?? 'DESIGN POINT' }), _jsx("div", { className: "case-points-visual", children: section.points.map((point, pointIndex) => {
                        const imageRight = point.align ? point.align === 'image-right' : pointIndex % 2 === 1;
                        return (_jsxs("article", { className: imageRight ? 'is-image-right' : 'is-image-left', children: [_jsxs("div", { children: [_jsxs("p", { children: ["DESIGN POINT ", pad(pointIndex + 1)] }), _jsx("h4", { children: point.title }), _jsx("p", { children: point.text })] }), _jsx(Placeholder, { src: point.image })] }, point.title));
                    }) })] }));
    }
    if (section.type === 'designSystem') {
        const devices = deviceOrder.flatMap((key) => {
            const image = section.devices?.[key];
            if (!image)
                return [];
            return [{ key, image }];
        });
        return (_jsxs("section", { className: "case-section", children: [_jsx(SectionHeading, { inline: true, index: index, title: section.title ?? 'DESIGN SYSTEM' }), _jsxs("div", { className: `ds-board${devices.length > 0 ? ' has-devices' : ''}`, children: [_jsxs("div", { className: "ds-board__copy", children: [section.colors && section.colors.length > 0 ? (_jsxs("div", { children: [_jsx("h4", { children: "COLOR" }), _jsx("ul", { className: "ds-swatches", children: section.colors.map((color) => (_jsxs("li", { children: [_jsx("i", { className: "ds-swatch", style: { background: color } }), _jsx("span", { children: color })] }, color))) })] })) : null, section.typography ? (_jsxs("div", { className: "ds-type", children: [_jsx("h4", { children: "TYPOGRAPHY" }), _jsxs("div", { children: [_jsx("p", { className: "ds-type__sample", children: "Aa" }), _jsxs("div", { children: [_jsx("p", { className: "ds-type__family", children: section.typography.family }), section.typography.styles.length > 0 ? (_jsx("ul", { children: section.typography.styles.map((style) => (_jsx("li", { children: style }, style))) })) : null] })] })] })) : null] }), devices.length > 0 ? (_jsx("div", { className: "ds-devices", "aria-label": "Device mockups", children: devices.map((device) => (_jsxs("article", { className: `ds-device is-${device.key}`, children: [_jsx("img", { src: device.image, alt: `${device.key} mockup`, draggable: false }), _jsx("h5", { children: device.key.toUpperCase() })] }, device.key))) })) : null] })] }));
    }
    if (section.type === 'process') {
        return (_jsxs("section", { className: "case-section", children: [_jsx(SectionHeading, { index: index, title: section.title ?? 'PROCESS' }), section.style === 'steps' ? (_jsx("ol", { className: "case-steps", children: section.steps.map((step, stepIndex) => (_jsxs("li", { children: [_jsx("span", { children: pad(stepIndex + 1) }), step] }, step))) })) : (_jsx("ol", { className: "case-flow", children: section.steps.map((step) => (_jsx("li", { children: step }, step))) }))] }));
    }
    if (section.type === 'role') {
        return (_jsxs("section", { className: "case-section", children: [_jsx(SectionHeading, { index: index, title: section.title ?? 'MY ROLE' }), _jsx("ul", { className: "case-role", children: section.items.map((item) => (_jsxs("li", { children: [_jsx("span", { children: item.label }), item.value ? _jsx("em", { children: item.value }) : null] }, item.label))) })] }));
    }
    if (section.type === 'screens') {
        return _jsx(ScreenGallery, { index: index, title: section.title ?? 'MAIN SCREENS', section: section });
    }
    if (section.type === 'responsive')
        return null;
    return (_jsxs("section", { className: "case-section", children: [_jsx(SectionHeading, { index: index, title: section.title ?? 'RESULT' }), section.description ? _jsx("p", { className: "case-lead", children: section.description }) : null, section.items && section.items.length > 0 ? (_jsx("ul", { className: "case-list", children: section.items.map((item) => (_jsx("li", { children: item }, item))) })) : null] }));
}
function sectionRank(type) {
    if (type === 'overview')
        return 0;
    if (type === 'designSystem')
        return 1;
    if (type === 'screens')
        return 2;
    return 3;
}
function orderedSections(sections) {
    return sections
        .map((section, index) => ({ section, index }))
        .filter(({ section }) => section.type !== 'goal' && section.type !== 'solution')
        .sort((a, b) => sectionRank(a.section.type) - sectionRank(b.section.type) || a.index - b.index)
        .map(({ section }) => section);
}
function DetailPageProject({ project, previous, next, onBack, onOpen }) {
    const lines = project.subtitle.split('\n').map((line) => line.trim()).filter(Boolean);
    const features = project.features ?? [];
    const colors = project.colors ?? [];
    const zoom = (project.zoom ?? []).filter((item) => item.title || item.desc);
    const tools = project.tools ?? [];
    const accent = project.accent || '#805457';
    const [previewOpen, setPreviewOpen] = useState(false);
    return (_jsxs("article", { className: "case-study dpp", style: { '--dpp-accent': accent }, children: [_jsx(BackNav, { onBack: onBack }), _jsxs("div", { className: "dpp-layout", children: [_jsxs("div", { className: "dpp-main", children: [_jsxs("header", { className: "dpp-hero", children: [_jsxs("div", { children: [_jsx("p", { className: "dpp-eyebrow", children: "PROJECT DETAIL" }), _jsx("h2", { children: project.name }), lines.length > 0 ? _jsx("p", { className: "dpp-desc", children: lines.join(' ') }) : null, (project.tags ?? []).length > 0 ? (_jsx("ul", { className: "dpp-tags", children: project.tags?.map((tag) => (_jsx("li", { children: tag }, tag))) })) : null, _jsxs("dl", { className: "dpp-meta", children: [project.year ? (_jsxs("div", { children: [_jsx("dt", { children: "Year" }), _jsx("dd", { children: project.year })] })) : null, project.period ? (_jsxs("div", { children: [_jsx("dt", { children: "Period" }), _jsx("dd", { children: project.period })] })) : null, project.role && project.role.length > 0 ? (_jsxs("div", { children: [_jsx("dt", { children: "Role" }), _jsx("dd", { children: project.role.join(', ') })] })) : null] }), tools.length > 0 ? (_jsxs("div", { className: "dpp-tools", children: [_jsx("p", { children: "Tools" }), _jsx("ul", { children: tools.map((tool) => (_jsx("li", { children: tool }, tool))) })] })) : null] }), project.heroMockup ? (_jsx("div", { className: "dpp-mockup", children: _jsx("img", { src: project.heroMockup, alt: `${project.name} 모바일 목업`, draggable: false }) })) : null] }), project.overviewHeadline || project.description || features.length > 0 ? (_jsx(OverviewPanel, { index: 1, stacked: true, headline: project.overviewHeadline, highlight: project.overviewHighlight, description: project.description, features: features.map((feature) => ({ title: feature.title, text: feature.desc })) })) : null, project.concept || colors.length > 0 ? (_jsxs("section", { className: "dpp-block", children: [_jsx("p", { className: "dpp-block__num", children: "02" }), _jsx("h3", { children: "DESIGN SYSTEM" }), project.concept ? _jsx("p", { className: "dpp-block__text", children: project.concept }) : null, _jsx("div", { className: "dpp-concept", children: _jsxs("div", { children: [colors.length > 0 ? (_jsxs("div", { className: "dpp-concept__group", children: [_jsx("p", { className: "dpp-label", children: "COLOR" }), _jsx("ul", { className: "dpp-colors", children: colors.map((color) => (_jsxs("li", { children: [_jsx("i", { style: { background: color } }), _jsx("span", { children: color })] }, color))) })] })) : null, _jsxs("div", { className: "dpp-concept__group", children: [_jsx("p", { className: "dpp-label", children: "TYPOGRAPHY" }), _jsxs("div", { className: "dpp-type", children: [_jsx("p", { children: "Aa" }), _jsxs("div", { children: [_jsx("strong", { children: "Pretendard" }), _jsx("span", { children: "Bold" }), _jsx("span", { children: "Medium" }), _jsx("span", { children: "Regular" })] })] })] })] }) })] })) : null, project.detailImage ? (_jsxs("section", { className: "dpp-block", children: [_jsx("p", { className: "dpp-block__num", children: "03" }), _jsx("h3", { children: "FULL DETAIL PAGE" }), _jsx("p", { className: "dpp-block__text", children: "\uC2E4\uC81C \uC0C1\uC138\uD398\uC774\uC9C0\uC758 \uC804\uCCB4 \uD750\uB984\uC744 \uD55C\uB208\uC5D0 \uD655\uC778\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4." }), _jsxs("div", { className: "dpp-timeline", "aria-hidden": "true", children: [_jsx("span", {}), _jsx("span", {}), _jsx("span", {}), _jsx("span", {}), _jsx("span", {})] })] })) : null, zoom.length > 0 ? (_jsxs("section", { className: "dpp-block", children: [_jsx("p", { className: "dpp-block__num", children: "04" }), _jsx("h3", { children: "ZOOM DETAIL" }), _jsx("p", { className: "dpp-block__text", children: "\uC8FC\uC694 \uC601\uC5ED\uC744 \uD655\uB300\uD558\uC5EC \uB514\uC790\uC778 \uC694\uC18C\uC640 \uC815\uBCF4\uB97C \uB354 \uC790\uC138\uD788 \uBCF4\uC5EC\uC90D\uB2C8\uB2E4." }), _jsx("ul", { className: "dpp-zoom", children: zoom.map((item) => (_jsxs("li", { children: [_jsx("h4", { children: item.title }), item.desc ? _jsx("p", { children: item.desc }) : null] }, item.title))) })] })) : null] }), project.detailImage ? (_jsx("aside", { className: "dpp-side", children: _jsxs("div", { className: "dpp-side__preview", children: [_jsx("p", { className: "dpp-side__label", children: "FULL PAGE PREVIEW" }), _jsx("p", { className: "dpp-side__sub", children: "\uC0C1\uC138\uD398\uC774\uC9C0 \uC804\uCCB4 \uBBF8\uB9AC\uBCF4\uAE30" }), _jsx("button", { type: "button", className: "dpp-side__frame", "aria-label": `${project.name} 상세페이지 전체 보기`, onClick: () => setPreviewOpen(true), children: _jsx("img", { src: project.detailImage, alt: "", draggable: false }) })] }) })) : null, previewOpen && project.detailImage ? (_jsx(ScreenLightbox, { src: project.detailImage, alt: `${project.name} 상세페이지 전체 이미지`, onClose: () => setPreviewOpen(false) })) : null] }), _jsxs("nav", { className: "case-pager", "aria-label": "\uB2E4\uB978 \uD504\uB85C\uC81D\uD2B8", children: [previous ? (_jsxs("button", { type: "button", onClick: () => onOpen(previous.id), children: [_jsx("span", { children: "PREVIOUS PROJECT" }), _jsxs("strong", { children: ["PROJECT ", previous.number] })] })) : (_jsx("span", {})), next ? (_jsxs("button", { type: "button", className: "is-next", onClick: () => onOpen(next.id), children: [_jsx("span", { children: "NEXT PROJECT" }), _jsxs("strong", { children: ["PROJECT ", next.number, " \u2192"] })] })) : null] })] }));
}
export default function ProjectDetailView({ project, previous, next, onBack, onOpen }) {
    if (project.category === 'detail') {
        return _jsx(DetailPageProject, { project: project, previous: previous, next: next, onBack: onBack, onOpen: onOpen });
    }
    const tags = (project.tags ?? []).filter(Boolean);
    const facts = [
        project.year ? { label: 'YEAR', value: project.year } : null,
        project.period ? { label: 'PERIOD', value: project.period } : null,
        project.role && project.role.length > 0 ? { label: 'ROLE', value: project.role.join(' · ') } : null,
        project.team ? { label: 'TEAM', value: project.team } : null,
        project.tools && project.tools.length > 0 ? { label: 'TOOLS', value: project.tools.join(' · ') } : null,
    ].filter((fact) => Boolean(fact));
    return (_jsxs("article", { className: "case-study", children: [_jsxs("header", { className: "case-hero", children: [_jsx(BackNav, { onBack: onBack }), _jsxs("div", { className: `case-hero__layout${project.heroMockup ? '' : ' is-copy-only'}`, children: [_jsxs("div", { className: "case-hero__copy", children: [_jsxs("p", { className: "case-hero__index", children: ["PROJECT ", project.number] }), _jsx("h2", { children: project.name }), project.subtitle ? _jsx("p", { className: "case-hero__subtitle", children: project.subtitle }) : null, tags.length > 0 ? (_jsx("ul", { className: "case-chips", children: tags.map((tag) => (_jsx("li", { children: tag }, tag))) })) : null, facts.length > 0 ? (_jsx("dl", { className: "case-facts", children: facts.map((fact) => (_jsxs("div", { children: [_jsx("dt", { children: fact.label }), _jsx("dd", { children: fact.value })] }, fact.label))) })) : null] }), project.heroMockup ? (project.website ? (_jsxs("a", { className: "project-hero-mockup has-image is-live", href: project.website, target: "_blank", rel: "noopener noreferrer", "aria-label": `Visit ${project.name} live website`, style: { '--mockup-mask': `url("${project.heroMockup}")` }, children: [_jsx("img", { src: project.heroMockup, alt: "", draggable: false }), _jsx("span", { className: "project-hero-mockup__cue", "aria-hidden": "true", children: _jsx(ArrowUpRight, { className: "project-hero-mockup__cue-icon" }) }), _jsxs("span", { className: "project-hero-mockup__live", children: ["VIEW LIVE SITE", _jsx(ArrowUpRight, {})] })] })) : (_jsx("div", { className: "project-hero-mockup has-image", children: _jsx("img", { src: project.heroMockup, alt: `${project.name} mockup`, draggable: false }) }))) : null] })] }), orderedSections(project.sections).map((section, index) => (_jsx(SectionBlock, { index: index + 1, section: section, summary: project.summary }, `${project.id}-${section.type}-${index}`))), _jsxs("nav", { className: "case-pager", "aria-label": "\uB2E4\uB978 \uD504\uB85C\uC81D\uD2B8", children: [previous ? (_jsxs("button", { type: "button", onClick: () => onOpen(previous.id), children: [_jsx("span", { children: "PREVIOUS PROJECT" }), _jsxs("strong", { children: ["PROJECT ", previous.number] })] })) : (_jsx("span", {})), next ? (_jsxs("button", { type: "button", className: "is-next", onClick: () => onOpen(next.id), children: [_jsx("span", { children: "NEXT PROJECT" }), _jsxs("strong", { children: ["PROJECT ", next.number, " \u2192"] })] })) : null] })] }));
}
