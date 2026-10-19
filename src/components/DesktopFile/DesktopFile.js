import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import FileIcon from './FileIcon';
import './DesktopFile.css';
export default function DesktopFile({ file, isActive, playIntro = false, onOpen, onHoverChange, }) {
    return (_jsxs("button", { type: "button", className: [
            'desktop-file',
            isActive ? 'is-active' : '',
            playIntro ? 'is-intro' : '',
        ]
            .filter(Boolean)
            .join(' '), style: {
            '--file-x': `${file.position.x}%`,
            '--file-y': `${file.position.y}%`,
            '--file-x-tablet': `${file.tabletPosition?.x ?? file.position.x}%`,
            '--file-y-tablet': `${file.tabletPosition?.y ?? file.position.y}%`,
        }, onClick: () => onOpen(file.id), onMouseEnter: () => onHoverChange(file.id), onMouseLeave: () => onHoverChange(null), onFocus: () => onHoverChange(file.id), onBlur: () => onHoverChange(null), "aria-label": `${file.name} 열기`, children: [_jsxs("span", { className: "desktop-file__icon-wrap", children: [_jsx("span", { className: "desktop-file__selection" }), _jsx(FileIcon, { type: file.icon })] }), _jsx("span", { className: "desktop-file__name", children: file.name })] }));
}
