import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ConnectKitButton } from 'connectkit';
export default function Header() {
    return (_jsxs("header", { className: "px-5 py-4 md:px-8 flex items-center justify-between relative z-50 border-b border-white/10 bg-black/30 backdrop-blur", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-9 h-9 bg-brand-red rounded-lg flex items-center justify-center font-black text-white text-lg", children: "P" }), _jsxs("div", { children: [_jsx("div", { className: "text-base md:text-lg font-black uppercase leading-none", children: "PDPD" }), _jsx("div", { className: "text-[11px] text-gray-500 font-bold uppercase mt-1", children: "Presale Desk" })] })] }), _jsx("div", { children: _jsx(ConnectKitButton, {}) })] }));
}
//# sourceMappingURL=Header.js.map