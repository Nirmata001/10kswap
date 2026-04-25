/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  ArrowDownUp, 
  Settings, 
  Wallet, 
  Plus, 
  ExternalLink, 
  ChevronDown, 
  Info,
  Search,
  Check,
  X,
  CreditCard,
  Droplets,
  Repeat
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface Token {
  symbol: string;
  name: string;
  icon: string;
  balance: string;
  color: string;
}

interface Pool {
  id: string;
  token0: Token;
  token1: Token;
  apr: string;
  tvl: string;
  volume: string;
  myPosition?: string;
  cardColor: string;
}

// --- Data ---
const TOKENS: Token[] = [
  { symbol: 'ETH', name: 'Ethereum', icon: '💎', balance: '1.24', color: 'bg-blue-500' },
  { symbol: 'USDC', name: 'USD Coin', icon: '💵', balance: '420.69', color: 'bg-cyan-500' },
  { symbol: 'WBTC', name: 'Wrapped Bitcoin', icon: '₿', balance: '0.045', color: 'bg-orange-500' },
  { symbol: 'LINK', name: 'Chainlink', icon: '🔗', balance: '120.0', color: 'bg-indigo-500' },
  { symbol: '10k', name: '10kSWAP', icon: '⚡', balance: '10000.0', color: 'bg-lime-400' },
];

const POOLS: Pool[] = [
  { 
    id: '1', 
    token0: TOKENS[4], 
    token1: TOKENS[0], 
    apr: '42.5%', 
    tvl: '$12.4M', 
    volume: '$2.1M', 
    myPosition: '$1,200', 
    cardColor: 'from-lime-400/20 to-blue-500/20' 
  },
  { 
    id: '2', 
    token0: TOKENS[0], 
    token1: TOKENS[1], 
    apr: '4.2%', 
    tvl: '$8.9M', 
    volume: '$4.5M', 
    myPosition: '$450', 
    cardColor: 'from-blue-500/20 to-cyan-500/20' 
  },
  { 
    id: '3', 
    token0: TOKENS[2], 
    token1: TOKENS[1], 
    apr: '12.8%', 
    tvl: '$15.2M', 
    volume: '$1.8M', 
    cardColor: 'from-orange-500/20 to-cyan-500/20' 
  },
];

// --- Components ---

function Navbar({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (tab: string) => void }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/40 backdrop-blur-xl py-3' : 'bg-transparent py-6'}`}>
      <div className="w-full px-8 md:px-12 flex justify-between items-center relative">
        <div className="flex items-center gap-2 shrink-0">
          <div className="text-3xl font-black text-orange-600 tracking-tighter">
            10k<span className="text-amber-600">SWAP</span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 absolute left-1/2 -translate-x-1/2">
          {['Swap', 'Liquidity'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab.toLowerCase())}
              className={`px-6 py-2 rounded-2xl text-sm font-black transition-all border-4 border-slate-900 ${
                activeTab === tab.toLowerCase() 
                  ? 'bg-orange-400 text-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]' 
                  : 'bg-white text-slate-500 hover:text-orange-600 hover:shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <button className="flex items-center gap-2 bg-orange-500 text-slate-900 border-4 border-slate-900 px-6 py-2.5 rounded-2xl font-black shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all group overflow-hidden relative shrink-0">
          <div className="w-2 h-2 bg-emerald-400 border border-slate-900 rounded-full animate-pulse mr-1"></div>
          0x7a...d2f
        </button>
      </div>
    </nav>
  );
}

function TokenInput({ 
  label, 
  token, 
  value, 
  onChange, 
  onSelectToken 
}: { 
  label: string, 
  token: Token, 
  value: string, 
  onChange: (val: string) => void,
  onSelectToken: () => void
}) {
  return (
    <div className="bg-white rounded-3xl p-5 border-4 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] group">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-black text-slate-900 uppercase tracking-wider">{label}</span>
        <span className="text-xs font-black text-orange-600">Balance: {token.balance}</span>
      </div>
      <div className="flex items-center gap-4">
        <input
          type="text"
          placeholder="0"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ''))}
          className="bg-transparent text-3xl font-black text-slate-900 outline-none w-full placeholder:text-slate-200"
        />
        <button 
          onClick={onSelectToken}
          className="flex items-center gap-2 bg-orange-100 px-3 py-1.5 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all shrink-0"
        >
          <div className={`w-6 h-6 rounded-full border-2 border-slate-900 flex items-center justify-center text-xs ${token.color}`}>
            {token.icon}
          </div>
          <span className="font-black text-slate-900 tracking-tight">{token.symbol}</span>
          <ChevronDown className="w-4 h-4 text-slate-900" />
        </button>
      </div>
    </div>
  );
}

function SwapPage() {
  const [tokenA, setTokenA] = useState(TOKENS[0]);
  const [tokenB, setTokenB] = useState(TOKENS[1]);
  const [amountA, setAmountA] = useState('');
  const [amountB, setAmountB] = useState('');
  const [slippage, setSlippage] = useState('0.5');

  const swapTokens = () => {
    setTokenA(tokenB);
    setTokenB(tokenA);
    setAmountA(amountB);
    setAmountB(amountA);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-xl mx-auto px-6 w-full"
    >
      <div className="bg-orange-50 rounded-[40px] p-8 shadow-[12px_12px_0px_0px_rgba(15,23,42,1)] border-4 border-slate-900 flex flex-col gap-4">
        <div className="flex justify-between items-center mb-2 px-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight italic -rotate-2">Swap Tokens</h2>
          <div className="flex gap-2">
            <button className="p-2.5 bg-white border-2 border-slate-900 rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all text-slate-900">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        <TokenInput 
          label="Sell" 
          token={tokenA} 
          value={amountA} 
          onChange={setAmountA} 
          onSelectToken={() => {}}
        />

        <div className="relative h-2 flex items-center justify-center -my-3 z-10">
          <button 
            onClick={swapTokens}
            className="bg-yellow-400 border-4 border-slate-900 p-3 rounded-2xl text-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:scale-110 active:shadow-none active:translate-x-[4px] active:translate-y-[4px] transition-all group"
          >
            <ArrowDownUp className="w-6 h-6 stroke-[3]" />
          </button>
        </div>

        <TokenInput 
          label="Buy" 
          token={tokenB} 
          value={amountB} 
          onChange={setAmountB} 
          onSelectToken={() => {}}
        />

        <div className="mt-4 space-y-3 px-1 mb-6">
          <div className="flex justify-between items-center text-sm">
            <span className="font-bold text-slate-400 uppercase tracking-widest text-[10px]">Price Rate</span>
            <span className="font-black text-slate-600">1 {tokenA.symbol} = 2,420.69 {tokenB.symbol}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-bold text-slate-400 uppercase tracking-widest text-[10px] flex items-center gap-1">
              Slippage <Info className="w-3 h-3" />
            </span>
            <div className="flex gap-1.5 p-1 bg-white rounded-xl border-2 border-slate-900">
              {['0.1', '0.5', '1.0'].map(val => (
                <button 
                  key={val}
                  onClick={() => setSlippage(val)}
                  className={`px-3 py-1 rounded-lg text-[10px] font-black transition-all ${
                    slippage === val 
                      ? 'bg-orange-600 text-white shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]' 
                      : 'text-slate-400 hover:text-orange-600'
                  }`}
                >
                  {val}%
                </button>
              ))}
            </div>
          </div>
        </div>

        <button className="w-full bg-orange-500 text-slate-900 border-4 border-slate-900 py-5 rounded-[40px] font-black text-2xl tracking-tight shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none active:scale-95 transition-all">
          CONFIRM SWAP!
        </button>
      </div>

    </motion.div>
  );
}

function LiquidityPage() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto px-6 w-full h-full flex flex-col justify-center py-4"
    >
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-6">
        <div>
          <h1 className="text-6xl font-black text-slate-900 mb-2 tracking-tighter italic -rotate-1">Your Stash</h1>
          <p className="text-slate-900 font-bold bg-yellow-300 inline-block px-4 py-1 border-2 border-slate-900 rounded-lg shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
            Collect rewards from your exclusive liquidity cards!
          </p>
        </div>
        <button className="flex items-center gap-3 bg-white text-orange-600 border-4 border-slate-900 px-8 py-5 rounded-[2.5rem] font-black shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none transition-all whitespace-nowrap">
          <Plus className="w-8 h-8 stroke-[3]" />
          Add More Juice
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {POOLS.map((pool, idx) => (
          <motion.div
            key={pool.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            whileHover={{ y: -12, rotateY: 5 }}
            className={`bg-white p-1 rounded-[44px] border-4 border-slate-900 shadow-[10px_10px_0px_0px_rgba(15,23,42,1)] relative overflow-hidden group cursor-pointer active:scale-95 transition-all`}
          >
            <div className={`bg-gradient-to-br ${pool.cardColor.replace('/20', '/40')} rounded-[36px] p-8 h-full flex flex-col relative overflow-hidden`}>
              
              <div className="relative flex justify-between items-start mb-8">
                <div className="flex -space-x-4">
                  <div className={`w-16 h-16 rounded-full border-4 border-slate-900 flex items-center justify-center text-2xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] ${pool.token0.color}`}>
                    {pool.token0.icon}
                  </div>
                  <div className={`w-16 h-16 rounded-full border-4 border-slate-900 flex items-center justify-center text-2xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] ${pool.token1.color}`}>
                    {pool.token1.icon}
                  </div>
                </div>
                <div className="px-4 py-2 bg-white border-2 border-slate-900 rounded-full text-[10px] font-black text-slate-900 tracking-widest uppercase flex items-center gap-2 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                  <div className="w-2 h-2 bg-orange-400 border border-slate-900 rounded-full animate-pulse"></div>
                  #{pool.id.padStart(4, '0')}
                </div>
              </div>

              <div className="relative mb-6">
                <h3 className="text-4xl font-black text-slate-900 tracking-tighter mb-1 uppercase italic">
                  {pool.token0.symbol} + {pool.token1.symbol}
                </h3>
                <span className="text-[12px] font-black text-slate-900 bg-yellow-400 border-2 border-slate-900 px-4 py-1 rounded-full uppercase tracking-wider inline-block rotate-2">Super Farm</span>
              </div>

              <div className="relative mt-auto">
                <div className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1">JUICE SCALE</div>
                <div className="text-5xl font-black text-slate-900 mb-6 italic drop-shadow-[2px_2px_0px_rgba(255,255,255,1)]">{pool.myPosition || '$0.00'}</div>
                
                <div className="flex justify-between items-center pt-6 border-t-4 border-slate-900/10">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Winnings</span>
                    <span className="text-2xl font-black text-emerald-600 underline decoration-4 underline-offset-4">+12.4 SWAP</span>
                  </div>
                  <button className="p-5 bg-slate-900 text-white rounded-2xl hover:bg-orange-500 hover:scale-110 active:translate-x-[2px] active:translate-y-[2px] transition-all shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
                    <ExternalLink className="w-6 h-6 stroke-[3]" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

    </motion.div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('swap');

  return (
    <div className="h-screen w-screen font-sans selection:bg-fuchsia-500 selection:text-white overflow-hidden flex flex-col relative">
      {/* Background Image */}
      <div 
        className="fixed inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{ backgroundImage: 'url("/look_at_these_202604250051.jpeg")' }}
      />

      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center pt-20">
        <AnimatePresence mode="wait">
          {activeTab === 'swap' ? (
            <SwapPage key="swap" />
          ) : (
            <LiquidityPage key="liquidity" />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
