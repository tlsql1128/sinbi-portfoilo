import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import toolCall from '../../assets/images/tool-call.webp';
import toolPdf from '../../assets/images/tool-pdf.webp';
import { tools } from '../../data/tools';
import { useI18n } from '../../i18n/LanguageProvider';
import './ToolDock.css';
function originFrom(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
    };
}
export default function ToolDock({ activeId, activeActionId, onSelect, onSelectAction, }) {
    const { t } = useI18n();
    const actions = [
        { id: 'contact', label: t('dockContact'), icon: toolCall },
        { id: 'resume', label: t('dockResume'), icon: toolPdf },
    ];
    return (_jsxs("div", { className: "tool-dock", children: [_jsx("div", { className: "dock-tools", role: "list", "aria-label": "Tools", children: tools.map((tool) => (_jsx("button", { type: "button", className: `tool-slot ${activeId === tool.id ? 'is-active' : ''}`, role: "listitem", "aria-label": `${tool.name} 정보 열기`, "aria-pressed": activeId === tool.id, onClick: (event) => onSelect(tool.id, originFrom(event)), children: _jsx("img", { src: tool.icon, alt: "", draggable: false }) }, tool.id))) }), _jsx("div", { className: "dock-divider", "aria-hidden": "true" }), _jsx("div", { className: "dock-actions", children: actions.map((action) => (_jsxs("div", { className: "dock-action-wrap", children: [_jsx("button", { type: "button", className: `dock-action ${activeActionId === action.id ? 'is-active' : ''}`, "aria-label": action.label, "aria-pressed": activeActionId === action.id, onClick: (event) => onSelectAction(action.id, originFrom(event)), children: _jsx("img", { src: action.icon, alt: "", draggable: false }) }), _jsx("span", { className: "dock-tip", role: "tooltip", children: action.label })] }, action.id))) })] }));
}
