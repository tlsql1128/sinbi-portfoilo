import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Calendar from './Calendar';
import MemoWidget from './MemoWidget';
import WeatherWidget from './WeatherWidget';
import './Widgets.css';
export default function WidgetStack() {
    return (_jsxs("div", { className: "kv-widget-stack", children: [_jsx(Calendar, {}), _jsx(WeatherWidget, {}), _jsx(MemoWidget, {})] }));
}
