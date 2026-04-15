import { motion } from 'framer-motion';
import { Activity, Globe2, ShieldCheck } from 'lucide-react';
import Header from './components/Header';
import PresaleWidget from './components/PresaleWidget';

const highlights = [
  { label: 'Omnichain Access', value: 'Ethereum + BSC', icon: Globe2 },
  { label: 'Settlement', value: 'USDT', icon: Activity },
  { label: 'Security', value: 'Audited Pattern', icon: ShieldCheck },
];

function App() {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-70" aria-hidden>
        <div className="absolute -left-36 top-10 h-80 w-80 rounded-full bg-brand-red/10 blur-3xl" />
        <div className="absolute -right-32 top-1/3 h-[22rem] w-[22rem] rounded-full bg-brand-red/10 blur-3xl" />
      </div>

      <Header />

      <main className="flex-1 w-full p-5 md:p-8">
        <div className="mx-auto w-full max-w-[1460px] min-h-[calc(100vh-9rem)] grid grid-cols-1 xl:grid-cols-[minmax(20rem,0.88fr)_minmax(0,1.35fr)] gap-6 lg:gap-8 items-stretch">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
            className="surface p-6 md:p-8 flex flex-col justify-between gap-10"
          >
            <div className="space-y-7">
              <div className="kicker">Official Presale</div>
              <div className="space-y-4">
                <h1 className="text-4xl md:text-6xl font-black leading-[1.03] text-white tracking-tight">
                  Buy PDPD before
                  <span className="text-brand-red"> public launch.</span>
                </h1>
                <p className="text-gray-300 text-base md:text-lg leading-relaxed max-w-2xl">
                  A production-grade presale experience with transparent on-chain execution, predictable pricing,
                  and seamless participation across supported mainnet networks.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="info-chip">Live Contract Reads</span>
                <span className="info-chip">Wallet Native Flow</span>
                <span className="info-chip">Owner Controls Enabled</span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="surface-subtle p-4 flex items-start gap-3">
                    <div className="mt-0.5 w-9 h-9 rounded-lg bg-brand-red/15 border border-brand-red/35 text-brand-red flex items-center justify-center shrink-0">
                      <Icon size={18} />
                    </div>
                    <div>
                      <div className="text-lg md:text-xl font-black text-white leading-tight">{item.value}</div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-gray-400">{item.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="flex w-full min-w-0"
          >
            <PresaleWidget />
          </motion.div>
        </div>
      </main>

      <footer className="px-5 md:px-8 py-5 text-gray-500 text-xs border-t border-white/10 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <span>© 2026 PDPD Token. All transactions settle directly on-chain.</span>
        <span>LayerZero V2 presale interface.</span>
      </footer>
    </div>
  );
}

export default App;
