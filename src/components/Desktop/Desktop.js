import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from 'react';
import { desktopFiles } from '../../data/desktopFiles';
import CustomCursor from '../CustomCursor/CustomCursor';
import DesktopFile from '../DesktopFile/DesktopFile';
import MenuBar from '../MenuBar/MenuBar';
import Window from '../Window/Window';
import AboutWindow from '../windows/AboutWindow';
import ContactWindow from '../windows/ContactWindow';
import NotesWindow from '../windows/NotesWindow';
import ProjectsWindow from '../windows/ProjectsWindow';
import ResumeWindow from '../windows/ResumeWindow';
import './Desktop.css';
function useIsCoarsePointer() {
    const [coarse, setCoarse] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia('(max-width: 640px), (hover: none)');
        const update = () => setCoarse(mq.matches);
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);
    return coarse;
}
function renderWindowContent(fileId) {
    switch (fileId) {
        case 'projects':
            return _jsx(ProjectsWindow, {});
        case 'about':
            return _jsx(AboutWindow, {});
        case 'resume':
            return _jsx(ResumeWindow, {});
        case 'notes':
            return _jsx(NotesWindow, {});
        case 'contact':
            return _jsx(ContactWindow, {});
        default:
            return null;
    }
}
export default function Desktop() {
    const [activeWindow, setActiveWindow] = useState(null);
    const [hoveredFileId, setHoveredFileId] = useState(null);
    const [playIntro, setPlayIntro] = useState(true);
    const isCoarse = useIsCoarsePointer();
    useEffect(() => {
        const id = window.setTimeout(() => setPlayIntro(false), 1800);
        return () => window.clearTimeout(id);
    }, []);
    const openFile = useCallback((fileId) => {
        setActiveWindow({ fileId, isClosing: false });
    }, []);
    const requestClose = useCallback(() => {
        setActiveWindow((prev) => (prev ? { ...prev, isClosing: true } : null));
    }, []);
    const completeClose = useCallback(() => {
        setActiveWindow(null);
    }, []);
    const activeFile = activeWindow
        ? desktopFiles.find((f) => f.id === activeWindow.fileId)
        : null;
    return (_jsxs("div", { className: "desktop-shell", children: [_jsx("div", { className: "desktop-shell__bg", "aria-hidden": "true" }), _jsxs("div", { className: "desktop-shell__ui", children: [_jsx(MenuBar, {}), _jsxs("main", { className: "desktop", "aria-label": "\uB370\uC2A4\uD06C\uD1B1", children: [_jsx("div", { className: "desktop__files", children: desktopFiles.map((file) => (_jsx(DesktopFile, { file: file, isActive: activeWindow?.fileId === file.id && !activeWindow.isClosing, playIntro: file.id === 'projects' && playIntro, onOpen: openFile, onHoverChange: setHoveredFileId }, file.id))) }), _jsx("p", { className: "desktop__hint", children: "\uAD81\uAE08\uD55C \uD30C\uC77C\uC744 \uC5F4\uC5B4\uBCF4\uC138\uC694." }), activeWindow && activeFile && (_jsx(Window, { title: activeFile.windowTitle, size: activeFile.windowSize, offset: activeFile.windowOffset, isClosing: activeWindow.isClosing, onClose: requestClose, onCloseComplete: completeClose, children: renderWindowContent(activeFile.id) }, activeFile.id))] })] }), _jsx(CustomCursor, { enabled: !isCoarse, visible: Boolean(hoveredFileId) && !activeWindow })] }));
}
