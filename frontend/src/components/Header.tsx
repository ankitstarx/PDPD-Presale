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
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const currentNetwork = NETWORKS.find((n) => n.id === chainId);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!dropdownRef.current) return;
      if (!dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSwitchNetwork = (newChainId: number) => {
    switchChain({ chainId: newChainId });
    setIsOpen(false);
  };

  return (
    <header className="sticky top-0 px-5 py-4 md:px-8 flex items-center justify-between relative z-50 border-b border-white/10 bg-black/45 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl border border-brand-red/40 bg-gradient-to-br from-brand-red/85 to-brand-red/60 flex items-center justify-center font-black text-white text-lg shadow-[0_10px_30px_rgba(230,50,69,0.3)]">
          P
        </div>
        <div>
          <div className="text-base md:text-lg font-black uppercase leading-none tracking-wide">PDPD</div>
          <div className="text-[11px] text-gray-400 font-bold uppercase mt-1 tracking-wider">Presale Desk</div>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        <div ref={dropdownRef} className="relative">
          <button
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-label="Switch network"
            className="btn-secondary flex items-center gap-2 min-h-10"
          >
            <span className="w-5 h-5 rounded-full bg-gradient-to-br from-brand-red/90 to-brand-red/55 flex items-center justify-center text-[10px] font-bold text-white">
              {currentNetwork?.symbol ?? '?'}
            </span>
            <span className="hidden sm:inline">{currentNetwork?.name ?? 'Network'}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>

          {isOpen && (
            <div className="absolute top-full right-0 mt-2 w-52 rounded-xl border border-white/10 bg-black/85 backdrop-blur-xl overflow-hidden shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
              {NETWORKS.map((network) => {
                const active = chainId === network.id;

                return (
                  <button
                    key={network.id}
                    onClick={() => handleSwitchNetwork(network.id)}
                    className={`w-full px-4 py-3 text-left text-sm font-semibold transition-colors flex items-center gap-3 ${
                      active ? 'bg-brand-red/15 text-white' : 'text-gray-300 hover:bg-white/[0.05]'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-gradient-to-br from-white/20 to-white/10 flex items-center justify-center text-xs font-bold">
                      {network.symbol}
                    </span>
                    <span>{network.name}</span>
                    {active && <span className="ml-auto text-brand-red text-xs">Active</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {isConnected && (
          <button
            onClick={() => disconnect()}
            className="btn-secondary flex items-center gap-2 min-h-10"
            title="Disconnect wallet"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        )}

        <ConnectKitButton />
      </div>
    </header>
  );
}
