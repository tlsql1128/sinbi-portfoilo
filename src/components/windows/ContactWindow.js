import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import './windows.css';
const FIELDS = [
    { label: 'EMAIL', placeholder: 'email@example.com' },
    { label: 'PHONE', placeholder: '010-0000-0000' },
    { label: 'CONTACT', placeholder: 'message placeholder' },
];
export default function ContactWindow() {
    return (_jsx("div", { className: "win-contact", children: _jsx("ul", { className: "win-contact__list", children: FIELDS.map((field) => (_jsxs("li", { className: "win-contact__item", children: [_jsx("span", { className: "win-contact__label", children: field.label }), _jsx("div", { className: "win-contact__value placeholder-block", children: _jsx("span", { className: "win-contact__ghost", children: field.placeholder }) })] }, field.label))) }) }));
}
