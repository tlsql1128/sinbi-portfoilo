import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import './Widgets.css';
const MEMOS = [
    { text: '포트폴리오 업데이트', done: true },
    { text: '레퍼런스 서치', done: false },
    { text: 'UI 디테일 수정', done: false },
    { text: '프로젝트 정리', done: false },
];
export default function MemoWidget() {
    return (_jsxs("section", { className: "kv-memo", "aria-label": "\uBA54\uBAA8", children: [_jsxs("div", { className: "kv-memo__header", children: [_jsx("h2", { className: "kv-memo__title", children: "Today" }), _jsx("span", { className: "kv-memo__add", "aria-hidden": "true", children: "+" })] }), _jsx("ul", { className: "kv-memo__list", children: MEMOS.map((memo) => (_jsxs("li", { className: "kv-memo__item", children: [_jsx("span", { className: `kv-memo__check${memo.done ? ' is-done' : ''}`, "aria-hidden": "true", children: memo.done ? '✓' : '' }), _jsx("span", { className: memo.done ? 'is-done' : '', children: memo.text })] }, memo.text))) })] }));
}
