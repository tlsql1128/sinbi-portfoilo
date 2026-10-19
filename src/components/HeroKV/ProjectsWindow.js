import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import projectsFolderImage from '../../assets/images/projects.webp';
import { projectCategories, projects, } from '../../data/projects';
import ProjectDetailView from './ProjectDetail';
import './ProjectsWindow.css';
function projectCategoryLine(project) {
    const label = projectCategories.find((item) => item.id === project.category)?.meta ?? '';
    return `${label} · UI/UX`;
}
function FolderGlyph() {
    return (_jsx("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: _jsx("path", { d: "M2.2 4.4c0-.7.5-1.2 1.2-1.2h3l1.1 1.2h5.1c.7 0 1.2.5 1.2 1.2v6c0 .7-.5 1.2-1.2 1.2H3.4c-.7 0-1.2-.5-1.2-1.2v-7.2Z", fill: "none", stroke: "currentColor", strokeWidth: "1.2", strokeLinejoin: "round" }) }));
}
function GridGlyph() {
    return (_jsxs("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: [_jsx("rect", { x: "2.2", y: "2.2", width: "4.6", height: "4.6", rx: "1", fill: "currentColor" }), _jsx("rect", { x: "9.2", y: "2.2", width: "4.6", height: "4.6", rx: "1", fill: "currentColor" }), _jsx("rect", { x: "2.2", y: "9.2", width: "4.6", height: "4.6", rx: "1", fill: "currentColor" }), _jsx("rect", { x: "9.2", y: "9.2", width: "4.6", height: "4.6", rx: "1", fill: "currentColor" })] }));
}
function ListGlyph() {
    return (_jsx("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: _jsx("path", { d: "M3 4.2h10M3 8h10M3 11.8h10", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }) }));
}
function ArrowRight() {
    return (_jsx("svg", { className: "project-featured__arrow", viewBox: "0 0 24 24", "aria-hidden": "true", children: _jsx("path", { d: "m9 6 6 6-6 6", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round" }) }));
}
function ArrowUpRight() {
    return (_jsxs("svg", { className: "project-shot__cue-icon", viewBox: "0 0 24 24", "aria-hidden": "true", children: [_jsx("path", { d: "M7 17 17 7", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }), _jsx("path", { d: "M7 7h10v10", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" })] }));
}
function Shot({ project }) {
    return (_jsxs("div", { className: `project-shot${project.image ? ' has-image' : ''}`, children: [project.image ? (_jsx("img", { src: project.image, alt: "", draggable: false })) : (_jsxs(_Fragment, { children: [_jsx("span", { className: "project-shot__label", children: "IMAGE" }), _jsx("span", { className: "project-shot__number", children: project.number })] })), _jsx("span", { className: "project-shot__cue", "aria-hidden": "true", children: _jsx(ArrowUpRight, {}) })] }));
}
function projectPath(id) {
    return `/projects/${id}`;
}
export default function ProjectsWindow({ isClosing, initialProjectId = null, initialCategory = null, requestedProjectId = null, requestedProjectToken = 0, onClose, onCloseComplete, }) {
    const [category, setCategory] = useState(initialCategory ?? 'all');
    const [query, setQuery] = useState('');
    const [view, setView] = useState('grid');
    const [selectedId, setSelectedId] = useState(initialProjectId);
    const mainRef = useRef(null);
    const listScrollRef = useRef(0);
    useEffect(() => {
        if (!requestedProjectToken || !requestedProjectId)
            return;
        setSelectedId(requestedProjectId);
    }, [requestedProjectId, requestedProjectToken]);
    const filtered = useMemo(() => {
        const keyword = query.trim().toLowerCase();
        const matched = projects.filter((project) => {
            const inCategory = category === 'all' || project.category === category;
            if (!inCategory)
                return false;
            if (!keyword)
                return true;
            return [project.name, project.disciplines, project.description, project.category, ...(project.tags ?? [])]
                .join(' ')
                .toLowerCase()
                .includes(keyword);
        });
        if (category !== 'all')
            return matched;
        return [
            ...matched.filter((project) => project.category !== 'detail'),
            ...matched.filter((project) => project.category === 'detail'),
        ];
    }, [category, query]);
    const featured = category === 'all' && view === 'grid' ? filtered.find((project) => project.featured) ?? null : null;
    const listed = featured ? filtered.filter((project) => project.id !== featured.id) : filtered;
    const selected = projects.find((project) => project.id === selectedId) ?? null;
    const catalogIndex = selected ? projects.findIndex((project) => project.id === selected.id) : -1;
    const previousProject = catalogIndex > 0 ? projects[catalogIndex - 1] : null;
    const nextProject = catalogIndex >= 0 && catalogIndex < projects.length - 1 ? projects[catalogIndex + 1] : null;
    const requestClose = useCallback(() => {
        if (window.location.pathname.startsWith('/projects')) {
            window.history.pushState({}, '', '/');
        }
        onClose();
    }, [onClose]);
    useEffect(() => {
        const onKey = (event) => {
            if (event.key === 'Escape')
                requestClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [requestClose]);
    useEffect(() => {
        const onPop = () => {
            const match = window.location.pathname.match(/^\/projects\/([^/]+)\/?$/);
            const id = match ? decodeURIComponent(match[1]) : null;
            setSelectedId(id && projects.some((project) => project.id === id) ? id : null);
        };
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, []);
    useEffect(() => {
        if (!isClosing)
            return;
        const timer = window.setTimeout(onCloseComplete, 360);
        return () => window.clearTimeout(timer);
    }, [isClosing, onCloseComplete]);
    useEffect(() => {
        const main = mainRef.current;
        if (!main)
            return;
        main.scrollTop = selectedId ? 0 : listScrollRef.current;
    }, [selectedId]);
    const openProject = (id) => {
        if (!selectedId && mainRef.current)
            listScrollRef.current = mainRef.current.scrollTop;
        setSelectedId(id);
        const nextPath = projectPath(id);
        if (window.location.pathname !== nextPath) {
            window.history.pushState({ projectId: id }, '', nextPath);
        }
    };
    const goBack = () => {
        setSelectedId(null);
        if (window.location.pathname.startsWith('/projects/')) {
            window.history.pushState({}, '', '/');
        }
    };
    return (_jsxs("div", { className: "projects-window", children: [_jsx("div", { className: `projects-window__overlay${isClosing ? ' is-closing' : ''}` }), _jsxs("div", { className: `projects-window__frame${isClosing ? ' is-closing' : ''}`, role: "dialog", "aria-modal": "true", "aria-label": "Projects", onAnimationEnd: (event) => {
                    if (event.target !== event.currentTarget)
                        return;
                    if (event.animationName === 'projects-window-out')
                        onCloseComplete();
                }, children: [_jsxs("header", { className: "projects-window__toolbar", children: [_jsx("div", { className: "projects-window__toolbar-nav", children: _jsxs("div", { className: "projects-window__lights", children: [_jsx("button", { type: "button", className: "projects-window__light is-red", "aria-label": "\uB2EB\uAE30", onClick: requestClose }), _jsx("button", { type: "button", className: "projects-window__light is-yellow", "aria-label": "\uC774\uC804 \uD398\uC774\uC9C0", disabled: !previousProject, onClick: () => {
                                                if (previousProject)
                                                    openProject(previousProject.id);
                                            } }), _jsx("button", { type: "button", className: "projects-window__light is-green", "aria-label": "\uB2E4\uC74C \uD398\uC774\uC9C0", disabled: !nextProject, onClick: () => {
                                                if (nextProject)
                                                    openProject(nextProject.id);
                                            } })] }) }), _jsx("div", { className: "projects-window__toolbar-title", children: _jsxs("p", { className: "projects-window__crumb", children: [_jsx(FolderGlyph, {}), _jsx("span", { children: "PROJECTS" })] }) }), _jsxs("div", { className: "projects-window__tools", children: [_jsxs("label", { className: "projects-window__search", children: [_jsx("span", { className: "sr-only", children: "\uD504\uB85C\uC81D\uD2B8 \uAC80\uC0C9" }), _jsx("input", { type: "search", value: query, placeholder: "Search projects...", onChange: (event) => {
                                                    setQuery(event.target.value);
                                                    setSelectedId(null);
                                                    if (window.location.pathname.startsWith('/projects/')) {
                                                        window.history.pushState({}, '', '/');
                                                    }
                                                } })] }), _jsxs("div", { className: "projects-window__views", role: "group", "aria-label": "\uBCF4\uAE30 \uBC29\uC2DD", children: [_jsx("button", { type: "button", className: view === 'grid' ? 'is-active' : '', "aria-label": "\uACA9\uC790 \uBCF4\uAE30", "aria-pressed": view === 'grid', onClick: () => setView('grid'), children: _jsx(GridGlyph, {}) }), _jsx("button", { type: "button", className: view === 'list' ? 'is-active' : '', "aria-label": "\uBAA9\uB85D \uBCF4\uAE30", "aria-pressed": view === 'list', onClick: () => setView('list'), children: _jsx(ListGlyph, {}) })] })] })] }), _jsxs("div", { className: "projects-window__body", children: [_jsxs("aside", { className: "projects-window__sidebar", children: [_jsx("div", { className: "projects-folder-preview", children: projectsFolderImage ? (_jsx("img", { src: projectsFolderImage, alt: "Projects folder", draggable: false })) : null }), _jsx("h2", { className: "projects-window__side-title", children: "PROJECTS" }), _jsx("p", { className: "projects-window__side-copy", children: "Selected works" }), _jsx("ul", { className: "projects-window__categories", children: projectCategories.map((item) => (_jsx("li", { children: _jsxs("button", { type: "button", className: category === item.id ? 'is-active' : '', onClick: () => {
                                                    setCategory(item.id);
                                                    setSelectedId(null);
                                                }, children: [_jsx(FolderGlyph, {}), _jsx("span", { children: item.label })] }) }, item.id))) })] }), _jsx("div", { className: "projects-window__main", ref: mainRef, children: selected ? (_jsx(ProjectDetailView, { project: selected, previous: previousProject, next: nextProject, onBack: goBack, onOpen: openProject })) : (_jsx("div", { className: "projects-window__results", children: filtered.length === 0 ? (_jsx("p", { className: "projects-window__empty", children: "\uD45C\uC2DC\uD560 \uD504\uB85C\uC81D\uD2B8\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4." })) : view === 'list' ? (_jsx("div", { className: "project-list", children: filtered.map((project) => (_jsxs("article", { className: "project-list__row", role: "link", tabIndex: 0, "aria-label": `${project.name} 열기`, onClick: () => openProject(project.id), onKeyDown: (event) => {
                                                if (event.key !== 'Enter' && event.key !== ' ')
                                                    return;
                                                event.preventDefault();
                                                openProject(project.id);
                                            }, children: [_jsx(Shot, { project: project }), _jsxs("div", { children: [_jsx("h3", { children: project.name }), _jsxs("p", { className: "project-meta", children: [_jsx("span", { children: projectCategoryLine(project) }), _jsx("span", { children: project.year })] })] })] }, project.id))) })) : (_jsxs(_Fragment, { children: [featured ? (_jsxs("section", { className: "project-featured", children: [_jsx("p", { className: "project-featured__eyebrow", children: "FEATURED PROJECT" }), _jsxs("article", { className: "project-featured__card", role: "link", tabIndex: 0, "aria-label": `${featured.name} 열기`, onClick: () => openProject(featured.id), onKeyDown: (event) => {
                                                            if (event.key !== 'Enter' && event.key !== ' ')
                                                                return;
                                                            event.preventDefault();
                                                            openProject(featured.id);
                                                        }, children: [_jsx("div", { className: "project-featured__visual", children: featured.image ? (_jsx("img", { src: featured.image, alt: "", draggable: false })) : null }), _jsxs("div", { className: "project-featured__info", children: [_jsx("h3", { children: featured.name }), _jsxs("p", { className: "project-meta", children: [_jsx("span", { children: projectCategoryLine(featured) }), _jsx("span", { children: featured.year })] }), featured.featuredDescription || featured.description ? (_jsx("p", { className: "project-featured__copy", children: featured.featuredDescription || featured.description })) : null, _jsxs("span", { className: "project-featured__action", children: ["VIEW PROJECT", _jsx("span", { className: "project-featured__line" }), _jsx(ArrowRight, {})] })] })] })] })) : null, listed.length > 0 ? (_jsx("div", { className: "project-grid", children: listed.map((project) => (_jsxs("article", { className: "project-card", role: "link", tabIndex: 0, "aria-label": `${project.name} 열기`, onClick: () => openProject(project.id), onKeyDown: (event) => {
                                                        if (event.key !== 'Enter' && event.key !== ' ')
                                                            return;
                                                        event.preventDefault();
                                                        openProject(project.id);
                                                    }, children: [_jsx(Shot, { project: project }), _jsx("h3", { children: project.name }), _jsxs("p", { className: "project-meta", children: [_jsx("span", { children: projectCategoryLine(project) }), _jsx("span", { children: project.year })] })] }, project.id))) })) : null] })) }, category)) })] })] })] }));
}
