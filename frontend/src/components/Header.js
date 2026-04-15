import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ConnectKitButton } from 'connectkit';
import { useChainId, useSwitchChain, useAccount, useDisconnect } from 'wagmi';
import { ChevronDown, LogOut } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
const NETWORKS = [
    { id: 1, name: 'Ethereum', symbol: 'ETH' },
    { id: 56, name: 'BSC', symbol: 'BNB' },
];
export default function Header() {
    const chainId = useChainId();
    const { switchChain } = useSwitchChain();
    const { isConnected } = useAccount();
    const { disconnect } = useDisconnect();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const currentNetwork = NETWORKS.find((n) => n.id === chainId);
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!dropdownRef.current)
                return;
            if (!dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);
    const handleSwitchNetwork = (newChainId) => {
        switchChain({ chainId: newChainId });
        setIsOpen(false);
    };
    return (_jsxs("header", { className: "sticky top-0 px-5 py-4 md:px-8 flex items-center justify-between relative z-50 border-b border-white/10 bg-black/45 backdrop-blur-xl", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 rounded-xl border border-brand-red/40 bg-gradient-to-br from-brand-red/85 to-brand-red/60 flex items-center justify-center font-black text-white text-lg shadow-[0_10px_30px_rgba(230,50,69,0.3)]", children: "P" }), _jsxs("div", { children: [_jsx("div", { className: "text-base md:text-lg font-black uppercase leading-none tracking-wide", children: "PDPD" }), _jsx("div", { className: "text-[11px] text-gray-400 font-bold uppercase mt-1 tracking-wider", children: "Presale Desk" })] })] }), _jsxs("div", { className: "flex items-center gap-2 md:gap-3", children: [_jsxs("div", { ref: dropdownRef, className: "relative", children: [_jsxs("button", { onClick: () => setIsOpen((prev) => !prev), "aria-expanded": isOpen, "aria-label": "Switch network", className: "btn-secondary flex items-center gap-2 min-h-10", children: [_jsx("span", { className: "w-5 h-5 rounded-full bg-gradient-to-br from-brand-red/90 to-brand-red/55 flex items-center justify-center text-[10px] font-bold text-white", children: currentNetwork?.symbol ?? '?' }), _jsx("span", { className: "hidden sm:inline", children: currentNetwork?.name ?? 'Network' }), _jsx(ChevronDown, { className: `w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}` })] }), isOpen && (_jsx("div", { className: "absolute top-full right-0 mt-2 w-52 rounded-xl border border-white/10 bg-black/85 backdrop-blur-xl overflow-hidden shadow-[0_18px_40px_rgba(0,0,0,0.45)]", children: NETWORKS.map((network) => {
                                    const active = chainId === network.id;
                                    return (_jsxs("button", { onClick: () => handleSwitchNetwork(network.id), className: `w-full px-4 py-3 text-left text-sm font-semibold transition-colors flex items-center gap-3 ${active ? 'bg-brand-red/15 text-white' : 'text-gray-300 hover:bg-white/[0.05]'}`, children: [_jsx("span", { className: "w-5 h-5 rounded-full bg-gradient-to-br from-white/20 to-white/10 flex items-center justify-center text-xs font-bold", children: network.symbol }), _jsx("span", { children: network.name }), active && _jsx("span", { className: "ml-auto text-brand-red text-xs", children: "Active" })] }, network.id));
                                }) }))] }), isConnected && (_jsxs("button", { onClick: () => disconnect(), className: "btn-secondary flex items-center gap-2 min-h-10", title: "Disconnect wallet", children: [_jsx(LogOut, { className: "w-4 h-4" }), _jsx("span", { className: "hidden sm:inline", children: "Logout" })] })), _jsx(ConnectKitButton, {})] })] }));
}
//# sourceMappingURL=Header.js.map