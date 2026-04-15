import { motion } from 'framer-motion';
import Header from './components/Header';
import PresaleWidget from './components/PresaleWidget';

function App() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col">
      <Header />

      <main className="flex-1 w-full p-5 md:p-8">
        <div className="w-full min-h-[calc(100vh-9rem)] grid grid-cols-1 xl:grid-cols-[minmax(20rem,0.85fr)_minmax(0,1.5fr)] gap-6 lg:gap-8 items-stretch">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
            className="surface p-6 md:p-8 flex flex-col justify-between gap-10"
          >
            <div className="space-y-7">
              <div className="inline-flex rounded-lg border border-brand-red/40 bg-brand-red/10 px-3 py-1 text-sm font-bold text-brand-red uppercase">
                Official presale
              </div>
              <div className="space-y-4">
                <h1 className="text-4xl md:text-6xl font-black leading-tight text-white">
                  Buy PDPD before the public launch.
                </h1>
                <p className="text-gray-400 text-base md:text-lg leading-relaxed max-w-2xl">
                  Peggy The DeadPool Dog Coin is an omnichain token built for fast participation across supported networks.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <div className="text-2xl font-black text-white">1000</div>
                <div className="text-sm font-semibold text-gray-500 uppercase">PDPD / USDT</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <div className="text-2xl font-black text-white">Instant</div>
                <div className="text-sm font-semibold text-gray-500 uppercase">Claiming</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <div className="text-2xl font-black text-white">USDT</div>
                <div className="text-sm font-semibold text-gray-500 uppercase">Settlement</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="flex w-full min-w-0"
          >
            <PresaleWidget />
          </motion.div>
        </div>
      </main>

      <footer className="px-5 md:px-8 py-5 text-gray-600 text-xs border-t border-white/10 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <span>© 2026 PDPD Token. Built with LayerZero V2.</span>
        <span>LayerZero V2 presale interface.</span>
      </footer>
    </div>
  )
}

export default App
