import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useRef, useState } from 'react';
import kvImage from '../../assets/images/kv.png';
import { dockActions } from '../../data/dockActions';
import { projectIdFromPath } from '../../data/projects';
import { tools } from '../../data/tools';
import MenuBar from '../MenuBar/MenuBar';
import LeftRail from './LeftRail';
import WidgetStack from './WidgetStack';
import PortfolioType from './PortfolioType';
import ProjectsWindow from './ProjectsWindow';
import ToolDock from './ToolDock';
import ToolModal from './ToolModal';
import './HeroKV.css';
function usePathname() {
    const [pathname, setPathname] = useState(() => window.location.pathname);
    useEffect(() => {
        const sync = () => setPathname(window.location.pathname);
        window.addEventListener('popstate', sync);
        const { pushState, replaceState } = window.history;
        window.history.pushState = function (...args) {
            pushState.apply(this, args);
            sync();
        };
        window.history.replaceState = function (...args) {
            replaceState.apply(this, args);
            sync();
        };
        return () => {
            window.removeEventListener('popstate', sync);
            window.history.pushState = pushState;
            window.history.replaceState = replaceState;
        };
    }, []);
    return pathname;
}
export default function HeroKV({ onChangeLanguage, onReplayIntro }) {
    const [open, setOpen] = useState(null);
    const [isClosing, setIsClosing] = useState(false);
    const pathname = usePathname();
    const projectDetailId = projectIdFromPath(pathname);
    const isProjectDetail = projectDetailId !== null;
    const [projectsOpen, setProjectsOpen] = useState(() => projectIdFromPath(window.location.pathname) !== null);
    const [launchProjectId, setLaunchProjectId] = useState(null);
    const [launchProjectToken, setLaunchProjectToken] = useState(0);
    const [launchCategory, setLaunchCategory] = useState(null);
    const [projectListKey, setProjectListKey] = useState(0);
    const initialProjectId = projectIdFromPath(window.location.pathname);
    const [projectsClosing, setProjectsClosing] = useState(false);
    const [origin, setOrigin] = useState(null);
    const openRef = useRef(null);
    const selectedTool = open?.kind === 'tool' ? (tools.find((tool) => tool.id === open.id) ?? null) : null;
    const selectedAction = open?.kind === 'action' ? dockActions[open.id] : null;
    const openFrom = useCallback((id, nextOrigin, next) => {
        if (openRef.current === null)
            setOrigin(nextOrigin);
        openRef.current = id;
        setIsClosing(false);
        setOpen(next);
    }, []);
    const selectTool = useCallback((id, nextOrigin) => {
        openFrom(id, nextOrigin, { kind: 'tool', id });
    }, [openFrom]);
    const selectAction = useCallback((id, nextOrigin) => {
        openFrom(id, nextOrigin, { kind: 'action', id });
    }, [openFrom]);
    const stepTool = useCallback((direction) => {
        const sequence = [
            ...tools.map((tool) => ({ kind: 'tool', id: tool.id })),
            { kind: 'action', id: 'contact' },
            { kind: 'action', id: 'resume' },
        ];
        setOpen((current) => {
            if (!current)
                return current;
            const index = sequence.findIndex((item) => item.kind === current.kind && item.id === current.id);
            if (index < 0)
                return current;
            const next = sequence[(index + direction + sequence.length) % sequence.length];
            openRef.current = next.id;
            return next;
        });
    }, []);
    const requestClose = useCallback(() => {
        setIsClosing(true);
    }, []);
    const openProjectFolder = useCallback(() => {
        setProjectsClosing(false);
        setLaunchCategory(null);
        setProjectsOpen(true);
    }, []);
    const openProjectCategory = useCallback((category) => {
        setProjectsClosing(false);
        setLaunchProjectId(null);
        setLaunchCategory(category);
        setProjectListKey((key) => key + 1);
        setProjectsOpen(true);
    }, []);
    const goHome = useCallback(() => {
        if (openRef.current)
            setIsClosing(true);
        if (projectsOpen)
            setProjectsClosing(true);
        if (window.location.pathname !== '/') {
            window.history.pushState({}, '', '/');
        }
    }, [projectsOpen]);
    const completeClose = useCallback(() => {
        openRef.current = null;
        setOpen(null);
        setIsClosing(false);
        setOrigin(null);
    }, []);
    return (_jsxs("section", { className: "hero-kv", "aria-label": "Key Visual", children: [_jsx("div", { className: "hero-kv__bg", "aria-hidden": "true", children: _jsx("img", { src: kvImage, alt: "", className: "hero-kv__bg-img", draggable: false }) }), isProjectDetail ? null : (_jsx(MenuBar, { overlay: true, onContact: (origin) => selectAction('contact', origin), onResume: (origin) => selectAction('resume', origin), onOpenProjects: (category) => openProjectCategory(category), onOpenFolder: openProjectFolder, onHome: goHome, onChangeLanguage: onChangeLanguage, onReplayIntro: onReplayIntro })), isProjectDetail ? null : (_jsxs("div", { className: "hero-kv__ui", children: [_jsx(LeftRail, { onOpenProjects: openProjectFolder, onOpenProject: (id) => {
                            setProjectsClosing(false);
                            setLaunchCategory(null);
                            setLaunchProjectId(id);
                            setLaunchProjectToken((token) => token + 1);
                            setProjectsOpen(true);
                            const nextPath = `/projects/${id}`;
                            if (window.location.pathname !== nextPath) {
                                window.history.pushState({ projectId: id }, '', nextPath);
                            }
                        } }), _jsx(WidgetStack, {}), _jsx(PortfolioType, {})] })), (selectedTool || selectedAction) && origin && (_jsx(ToolModal, { origin: origin, isClosing: isClosing, onClose: requestClose, onCloseComplete: completeClose, tool: selectedTool ?? undefined, action: selectedAction ?? undefined, onPrev: () => stepTool(-1), onNext: () => stepTool(1) })), projectsOpen ? (_jsx(ProjectsWindow, { isClosing: projectsClosing, initialProjectId: launchProjectId ?? initialProjectId, initialCategory: launchCategory, requestedProjectId: launchProjectId, requestedProjectToken: launchProjectToken, onClose: () => setProjectsClosing(true), onCloseComplete: () => {
                    setProjectsOpen(false);
                    setProjectsClosing(false);
                } }, projectListKey)) : null, isProjectDetail ? null : (_jsx(ToolDock, { activeId: !isClosing && open?.kind === 'tool' ? open.id : null, activeActionId: !isClosing && open?.kind === 'action' ? open.id : null, onSelect: selectTool, onSelectAction: selectAction }))] }));
}
