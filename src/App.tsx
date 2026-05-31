/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { 
  ArrowDownUp, 
  Settings, 
  Wallet, 
  ExternalLink, 
  ChevronDown, 
  Info,
  Search,
  Check,
  X,
  CreditCard,
  Droplets,
  Repeat,
  Loader2,
  Volume2,
  VolumeX
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAccount, useConnect, useDisconnect, useBalance, useReadContract, usePublicClient, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits, formatUnits } from 'viem';

const erc20ABI = [{
  name: 'balanceOf',
  type: 'function',
  stateMutability: 'view',
  inputs: [{ name: 'account', type: 'address' }],
  outputs: [{ name: '', type: 'uint256' }]
}] as const;

const erc20ApproveABI = [{
  name: 'approve',
  type: 'function',
  stateMutability: 'nonpayable',
  inputs: [
    { name: 'spender', type: 'address' },
    { name: 'amount', type: 'uint256' },
  ],
  outputs: [{ name: '', type: 'bool' }],
}] as const;

const swapRouterABI = [{
  name: 'exactInputSingle',
  type: 'function',
  stateMutability: 'payable',
  inputs: [{
    name: 'params',
    type: 'tuple',
    components: [
      { name: 'tokenIn', type: 'address' },
      { name: 'tokenOut', type: 'address' },
      { name: 'fee', type: 'uint24' },
      { name: 'recipient', type: 'address' },
      { name: 'amountIn', type: 'uint256' },
      { name: 'amountOutMinimum', type: 'uint256' },
      { name: 'sqrtPriceLimitX96', type: 'uint160' },
    ],
  }],
  outputs: [{ name: 'amountOut', type: 'uint256' }],
}] as const;

const quoterABI = [{
  name: 'quoteExactInputSingle',
  type: 'function',
  stateMutability: 'nonpayable',
  inputs: [{ name: 'params', type: 'tuple', components: [
    { name: 'tokenIn', type: 'address' },
    { name: 'tokenOut', type: 'address' },
    { name: 'amountIn', type: 'uint256' },
    { name: 'fee', type: 'uint24' },
    { name: 'sqrtPriceLimitX96', type: 'uint160' },
  ]}],
  outputs: [
    { name: 'amountOut', type: 'uint256' },
    { name: 'sqrtPriceX96After', type: 'uint160' },
    { name: 'initializedTicksCrossed', type: 'uint32' },
    { name: 'gasEstimate', type: 'uint256' },
  ]
}] as const;

const QUOTER_ADDRESS = '0x661e93cca42afacb172121ef892830ca3b70f08d';
const SWAP_ROUTER_ADDRESS = '0xfe31f71c1b106eac32f1a19239c9a9a72ddfb900';
const WMON_ADDRESS = '0x3bd359C1119dA7Da1D913D1C4D2B7c461115433A';

// --- Sound Synthesizer System ---
interface SoundConfig {
  enabled: boolean;
}

export const soundConfig: SoundConfig = {
  enabled: typeof window !== 'undefined' ? localStorage.getItem('soundEnabled') !== 'false' : true,
};

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export const playSound = (type: 'click' | 'select' | 'swap' | 'success' | 'error') => {
  if (!soundConfig.enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(700, now + 0.04);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } 
    else if (type === 'select') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.1);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    } 
    else if (type === 'swap') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(650, now + 0.18);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } 
    else if (type === 'success') {
      const playTone = (freq: number, startDelay: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + startDelay);
        
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1500, now + startDelay);
        filter.frequency.exponentialRampToValueAtTime(900, now + startDelay + duration);
        
        gain.gain.setValueAtTime(0.0, now + startDelay);
        gain.gain.linearRampToValueAtTime(0.1, now + startDelay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + startDelay + duration);
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + startDelay);
        osc.stop(now + startDelay + duration + 0.05);
      };
      playTone(523.25, 0.0, 0.25);     // C5
      playTone(659.25, 0.06, 0.25);    // E5
      playTone(783.99, 0.12, 0.25);    // G5
      playTone(1046.50, 0.18, 0.45);   // C6
    } 
    else if (type === 'error') {
      const playBuzz = (freq: number, startDelay: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + startDelay);
        gain.gain.setValueAtTime(0.08, now + startDelay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + startDelay + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + startDelay);
        osc.stop(now + startDelay + duration + 0.05);
      };
      playBuzz(150, 0.0, 0.1);
      playBuzz(135, 0.11, 0.14);
    }
  } catch (e) {
    console.warn('Audio blocked or unsupported:', e);
  }
};

// --- Types ---
interface Token {
  symbol: string;
  name: string;
  address: string;
  decimals: number;
  icon: string;
  balance: string;
  color: string;
}

// --- Data ---
const TOKENS: Token[] = [
  { symbol: 'MON', name: 'Monad', address: 'NATIVE', decimals: 18, icon: 'https://raw.githubusercontent.com/monad-crypto/token-list/refs/heads/main/assets/monad.svg', balance: '0', color: 'bg-purple-500' },
  { symbol: 'WMON', name: 'Wrapped MON', address: '0x3bd359C1119dA7Da1D913D1C4D2B7c461115433A', decimals: 18, icon: 'https://raw.githubusercontent.com/monad-crypto/token-list/refs/heads/main/assets/monad.svg', balance: '0', color: 'bg-purple-400' },
  { symbol: 'USDC', name: 'USD Coin', address: '0x754704Bc059F8C67012fEd69BC8A327a5aafb603', decimals: 6, icon: 'https://raw.githubusercontent.com/monad-crypto/token-list/refs/heads/main/mainnet/USDC/logo.svg', balance: '0', color: 'bg-cyan-500' },
  { symbol: 'USDT', name: 'Tether', address: '0xe7cd86e13AC4309349F30B3435a9d337750fC82D', decimals: 6, icon: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xdAC17F958D2ee523a2206206994597C13D831ec7/logo.png', balance: '0', color: 'bg-green-500' },
  { symbol: 'WETH', name: 'Wrapped Ether', address: '0xEE8c0E9f1BFFb4Eb878d8f15f368A02a35481242', decimals: 18, icon: 'https://raw.githubusercontent.com/monad-crypto/token-list/refs/heads/main/mainnet/WETH/logo.svg', balance: '0', color: 'bg-blue-500' },
];

// --- Components ---

function Navbar({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (tab: string) => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [showConnectors, setShowConnectors] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowConnectors(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const shortenedAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '';

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/40 backdrop-blur-xl py-3' : 'bg-transparent py-6'}`}>
      <div className="w-full px-8 md:px-12 flex justify-between items-center relative">
        <div className="flex items-center gap-2 shrink-0">
          <img src="https://pbs.twimg.com/profile_images/1954851397649711104/evoBVFM0_400x400.jpg" alt="10kSWAP Logo" className="w-8 h-8 rounded-full border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] object-cover" />
          <div className="text-3xl font-black text-orange-600 tracking-tighter">
            10k<span className="text-amber-600">SWAP</span>
          </div>
        </div>

        <div className="relative" ref={dropdownRef}>
          {isConnected ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-orange-500 text-slate-900 border-4 border-slate-900 px-6 py-2.5 rounded-2xl font-black shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] group overflow-hidden relative shrink-0">
                <div className="w-2 h-2 bg-emerald-400 border border-slate-900 rounded-full animate-pulse mr-1"></div>
                {shortenedAddress}
              </div>
              <button 
                onClick={() => { playSound('error'); disconnect(); }}
                className="flex items-center justify-center bg-white text-slate-900 border-4 border-slate-900 p-2.5 rounded-2xl font-black shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none active:scale-95 transition-all shrink-0"
              >
                <X className="w-5 h-5 stroke-[3]" />
              </button>
            </div>
          ) : (
            <>
              <button 
                onClick={() => { playSound('click'); setShowConnectors(!showConnectors); }}
                className="flex items-center gap-2 bg-orange-500 text-slate-900 border-4 border-slate-900 px-6 py-2.5 rounded-2xl font-black shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all group overflow-hidden relative shrink-0"
              >
                Connect Wallet
              </button>
              
              <AnimatePresence>
                {showConnectors && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-4 bg-white border-4 border-slate-900 rounded-3xl p-3 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] min-w-[200px] z-[60]"
                  >
                    <div className="flex flex-col gap-2">
                      {[...connectors].sort((a, b) => {
                        if (a.name === 'Injected') return 1;
                        if (b.name === 'Injected') return -1;
                        return 0;
                      }).map((connector) => (
                        <button
                          key={connector.id}
                          onClick={() => {
                            playSound('select');
                            connect({ connector });
                            setShowConnectors(false);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 bg-orange-100 hover:bg-orange-200 border-2 border-slate-900 rounded-2xl font-black text-slate-900 transition-all shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                        >
                          {connector.icon ? (
                            <img src={connector.icon} alt={connector.name} className="w-6 h-6 rounded-md object-contain" />
                          ) : (
                            <Wallet className="w-6 h-6 text-slate-900" />
                          )}
                          {connector.name === 'Rabby Wallet' ? 'Rabby' : connector.name}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

function TokenInput({ 
  label, 
  token, 
  value, 
  onChange, 
  onSelectToken,
  balance,
  isLoading
}: { 
  label: string, 
  token: Token, 
  value: string, 
  onChange: (val: string) => void, 
  onSelectToken: () => void,
  balance: string,
  isLoading?: boolean
}) {
  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-5 border-4 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] group">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-black text-slate-900 uppercase tracking-wider">{label}</span>
        <span className="text-xs font-black text-orange-600">Balance: {balance}</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative w-full">
          <input
            type="text"
            placeholder="0"
            value={value}
            onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ''))}
            className="bg-transparent text-3xl font-black text-slate-900 outline-none w-full placeholder:text-slate-500"
            disabled={label === 'Buy'}
          />
          {isLoading && (
            <div className="absolute right-0 top-1/2 -translate-y-1/2">
              <Loader2 className="w-6 h-6 text-orange-500 animate-spin" />
            </div>
          )}
        </div>
        <button 
          onClick={onSelectToken}
          className="flex items-center gap-2 bg-orange-100 px-3 py-1.5 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all shrink-0"
        >
          <img 
            src={token.icon} 
            alt={token.symbol}
            className="w-6 h-6 rounded-full border-2 border-slate-900"
            onError={(e) => { e.currentTarget.style.display = 'none' }}
          />
          <span className="font-black text-slate-900 tracking-tight">{token.symbol}</span>
          <ChevronDown className="w-4 h-4 text-slate-900" />
        </button>
      </div>
    </div>
  );
}

interface TokenListItemProps {
  token: Token;
  userAddress: `0x${string}` | undefined;
  onSelect: (t: Token) => void;
  key?: string;
}

function TokenListItem({ 
  token, 
  userAddress, 
  onSelect 
}: TokenListItemProps) {
  const { data: nativeBalance } = useBalance({
    address: token.address === 'NATIVE' ? userAddress : undefined,
  });

  const { data: erc20Balance } = useReadContract({
    address: token.address !== 'NATIVE' ? token.address as `0x${string}` : undefined,
    abi: erc20ABI,
    functionName: 'balanceOf',
    args: userAddress ? [userAddress] : undefined,
  });

  const formattedBalance = () => {
    if (!userAddress) return '0.0000';
    if (token.address === 'NATIVE') {
      return nativeBalance ? (Number(nativeBalance.value) / 10 ** 18).toFixed(4) : '0.0000';
    }
    return erc20Balance !== undefined ? (Number(erc20Balance) / 10 ** token.decimals).toFixed(4) : '0.0000';
  };

  return (
    <button
      onClick={() => onSelect(token)}
      className="w-full flex items-center justify-between p-4 bg-white hover:bg-orange-100 border-4 border-slate-900 rounded-2xl transition-all shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none mb-2"
    >
      <div className="flex items-center gap-4">
        <img 
          src={token.icon} 
          alt={token.symbol}
          className="w-12 h-12 rounded-full border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]"
          onError={(e) => { e.currentTarget.style.display = 'none' }}
        />
        <div className="text-left">
          <div className="font-black text-slate-900 text-lg uppercase tracking-tight">{token.symbol}</div>
          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{token.name}</div>
        </div>
      </div>
      <div className="text-right">
        <div className="font-black text-slate-900">{formattedBalance()}</div>
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Balance</div>
      </div>
    </button>
  );
}

function TokenSelectorModal({ 
  isOpen, 
  onClose, 
  onSelect, 
  excludeToken,
  address
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  onSelect: (token: Token) => void,
  excludeToken?: Token,
  address?: `0x${string}`
}) {
  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredTokens = TOKENS.filter(t => 
    (t.symbol.toLowerCase().includes(searchTerm.toLowerCase()) || 
     t.name.toLowerCase().includes(searchTerm.toLowerCase())) &&
    t.address !== excludeToken?.address
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => { playSound('click'); onClose(); }}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-orange-50 border-4 border-slate-900 rounded-[40px] shadow-[12px_12px_0px_0px_rgba(15,23,42,1)] overflow-hidden flex flex-col max-h-[80vh]"
          >
            <div className="p-6 border-b-4 border-slate-900">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black text-slate-900 italic -rotate-1">Select Juice</h3>
                <button 
                  onClick={() => { playSound('click'); onClose(); }}
                  className="p-2 hover:bg-orange-100 rounded-xl transition-all"
                >
                  <X className="w-6 h-6 text-slate-900 stroke-[3]" />
                </button>
              </div>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="text"
                  placeholder="Search by name or address"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white border-4 border-slate-900 rounded-2xl py-4 pl-12 pr-4 font-bold text-slate-900 outline-none focus:ring-4 focus:ring-orange-200 transition-all shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]"
                />
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {filteredTokens.map((t) => {
                return (
                  <TokenListItem 
                    key={t.address}
                    token={t}
                    userAddress={address}
                    onSelect={(token) => {
                      playSound('select');
                      onSelect(token);
                      onClose();
                    }}
                  />
                );
              })}
              {filteredTokens.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">🧊</div>
                  <div className="font-black text-slate-400">No juice found!</div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function SwapPage() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();
  
  const [tokenA, setTokenA] = useState(TOKENS[0]);
  const [tokenB, setTokenB] = useState(TOKENS[2]);
  const [amountA, setAmountA] = useState('');
  const [amountB, setAmountB] = useState('');
  const [slippage, setSlippage] = useState('0.5');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectingFor, setSelectingFor] = useState<'A' | 'B' | null>(null);
  const [isQuoting, setIsQuoting] = useState(false);
  const [quoteError, setQuoteError] = useState(false);
  const [estimatedGas, setEstimatedGas] = useState<bigint | null>(null);
  const [gasPrice, setGasPrice] = useState<bigint | null>(null);
  
  const [swapStatus, setSwapStatus] = useState<'idle' | 'approving' | 'swapping' | 'success' | 'error'>('idle');
  const [txHash, setTxHash] = useState<string | null>(null);

  const [soundOn, setSoundOn] = useState(() => soundConfig.enabled);

  const toggleSound = () => {
    const next = !soundOn;
    soundConfig.enabled = next;
    localStorage.setItem('soundEnabled', String(next));
    setSoundOn(next);
    if (next) {
      setTimeout(() => playSound('select'), 50);
    }
  };

  // Fetch gas price once or periodically
  useEffect(() => {
    const fetchGasPrice = async () => {
      if (publicClient) {
        try {
          const price = await publicClient.getGasPrice();
          setGasPrice(price);
        } catch (err) {
          console.error('Failed to fetch gas price:', err);
        }
      }
    };
    fetchGasPrice();
    const interval = setInterval(fetchGasPrice, 30000); // 30s
    return () => clearInterval(interval);
  }, [publicClient]);

  // Helper to format balance
  const formatBalance = (rawBalance: bigint | undefined, decimals: number) => {
    if (!rawBalance) return '0.0000';
    const balance = Number(rawBalance) / 10 ** decimals;
    return balance.toLocaleString(undefined, { maximumFractionDigits: 4, minimumFractionDigits: 4 });
  };

  // Balance for Token A
  const { data: balanceA_Native, refetch: refetchA_Native } = useBalance({
    address: tokenA.address === 'NATIVE' ? address : undefined,
  });
  const { data: balanceA_ERC20, refetch: refetchA_ERC20 } = useReadContract({
    address: tokenA.address !== 'NATIVE' ? tokenA.address as `0x${string}` : undefined,
    abi: erc20ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  });

  // Balance for Token B
  const { data: balanceB_Native, refetch: refetchB_Native } = useBalance({
    address: tokenB.address === 'NATIVE' ? address : undefined,
  });
  const { data: balanceB_ERC20, refetch: refetchB_ERC20 } = useReadContract({
    address: tokenB.address !== 'NATIVE' ? tokenB.address as `0x${string}` : undefined,
    abi: erc20ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  });

  const refetchBalances = () => {
    refetchA_Native();
    refetchA_ERC20();
    refetchB_Native();
    refetchB_ERC20();
  };

  const displayBalanceA = isConnected 
    ? (tokenA.address === 'NATIVE' 
        ? formatBalance(balanceA_Native?.value, tokenA.decimals) 
        : formatBalance(balanceA_ERC20 as bigint | undefined, tokenA.decimals))
    : '0.0000';

  const displayBalanceB = isConnected 
    ? (tokenB.address === 'NATIVE' 
        ? formatBalance(balanceB_Native?.value, tokenB.decimals) 
        : formatBalance(balanceB_ERC20 as bigint | undefined, tokenB.decimals))
    : '0.0000';

  // Quoting Logic
  useEffect(() => {
    if (!amountA || parseFloat(amountA) <= 0) {
      setAmountB('');
      setQuoteError(false);
      setEstimatedGas(null);
      return;
    }

    const handler = setTimeout(async () => {
      if (!publicClient) return;
      setIsQuoting(true);
      setQuoteError(false);

      try {
        const tokenIn = tokenA.address === 'NATIVE' ? WMON_ADDRESS : tokenA.address;
        const tokenOut = tokenB.address === 'NATIVE' ? WMON_ADDRESS : tokenB.address;
        const parsedAmountIn = parseUnits(amountA, tokenA.decimals);

        const { result } = await publicClient.simulateContract({
          address: QUOTER_ADDRESS,
          abi: quoterABI,
          functionName: 'quoteExactInputSingle',
          args: [{
            tokenIn: tokenIn as `0x${string}`,
            tokenOut: tokenOut as `0x${string}`,
            amountIn: parsedAmountIn,
            fee: 3000,
            sqrtPriceLimitX96: BigInt(0),
          }],
        });

        const [amountOut, , , gasEstimate] = result as [bigint, bigint, number, bigint];
        setAmountB(formatUnits(amountOut, tokenB.decimals));
        setEstimatedGas(gasEstimate);
      } catch (err) {
        console.error('Quote error:', err);
        setAmountB('No route found');
        setQuoteError(true);
        setEstimatedGas(null);
      } finally {
        setIsQuoting(false);
      }
    }, 500);

    return () => clearTimeout(handler);
  }, [amountA, tokenA, tokenB, publicClient]);

  const swapTokens = () => {
    playSound('swap');
    const tempToken = tokenA;
    setTokenA(tokenB);
    setTokenB(tempToken);
    setAmountA(amountB);
    setAmountB(amountA);
    if (swapStatus === 'success' || swapStatus === 'error') setSwapStatus('idle');
  };

  const handleSwap = async () => {
    if (!address || !amountA || !amountB || quoteError) return;

    try {
      setSwapStatus('idle');
      setTxHash(null);
      playSound('click');

      const parsedAmountIn = parseUnits(amountA, tokenA.decimals);
      const slippageBps = BigInt(Math.round(parseFloat(slippage) * 100));
      const amountOutMinimum = parseUnits(amountB, tokenB.decimals) * (10000n - slippageBps) / 10000n;

      const tokenIn = tokenA.address === 'NATIVE' ? WMON_ADDRESS : tokenA.address;
      const tokenOut = tokenB.address === 'NATIVE' ? WMON_ADDRESS : tokenB.address;

      // 1. Approval if needed
      if (tokenA.address !== 'NATIVE') {
        setSwapStatus('approving');
        playSound('click');
        const approveTx = await writeContractAsync({
          address: tokenA.address as `0x${string}`,
          abi: erc20ApproveABI,
          functionName: 'approve',
          args: [SWAP_ROUTER_ADDRESS as `0x${string}`, parsedAmountIn],
          account: address as `0x${string}`,
        } as any);
        await publicClient?.waitForTransactionReceipt({ hash: approveTx });
      }

      // 2. Swap
      setSwapStatus('swapping');
      playSound('click');
      const swapTx = await writeContractAsync({
        address: SWAP_ROUTER_ADDRESS as `0x${string}`,
        abi: swapRouterABI,
        functionName: 'exactInputSingle',
        args: [{
          tokenIn: tokenIn as `0x${string}`,
          tokenOut: tokenOut as `0x${string}`,
          fee: 3000,
          recipient: address as `0x${string}`,
          amountIn: parsedAmountIn,
          amountOutMinimum: amountOutMinimum,
          sqrtPriceLimitX96: BigInt(0),
        }],
        value: tokenA.address === 'NATIVE' ? parsedAmountIn : undefined,
        account: address as `0x${string}`,
      } as any);

      setTxHash(swapTx);
      await publicClient?.waitForTransactionReceipt({ hash: swapTx });
      playSound('success');
      setSwapStatus('success');
      setAmountA('');
      setAmountB('');
      refetchBalances();
      setTimeout(() => {
        setSwapStatus('idle');
        setTxHash(null);
      }, 5000);
    } catch (err) {
      console.error('Swap execution error:', err);
      playSound('error');
      setSwapStatus('error');
    }
  };

  const getButtonText = () => {
    if (!isConnected) return 'CONNECT WALLET';
    if (swapStatus === 'approving') return 'APPROVING...';
    if (swapStatus === 'swapping') return 'SWAPPING...';
    if (swapStatus === 'success') return 'SUCCESS! ✓';
    if (swapStatus === 'error') return 'RETRY SWAP';
    return 'CONFIRM SWAP!';
  };

  const handleSelectToken = (token: Token) => {
    if (selectingFor === 'A') {
      setTokenA(token);
    } else {
      setTokenB(token);
    }
    if (swapStatus === 'success' || swapStatus === 'error') setSwapStatus('idle');
  };

  const handlePercentageSelect = (percent: number) => {
    let rawBalance: bigint | undefined;
    if (tokenA.address === 'NATIVE') {
      rawBalance = balanceA_Native?.value;
    } else {
      rawBalance = balanceA_ERC20 as bigint | undefined;
    }

    if (!rawBalance) return;

    // For NATIVE, we might want to subtract a bit for gas if it's 100%
    // but the user asked for 25, 50, 75, so we'll do straight percentages.
    const amount = (rawBalance * BigInt(percent)) / 100n;
    setAmountA(formatUnits(amount, tokenA.decimals));
    if (swapStatus === 'success' || swapStatus === 'error') setSwapStatus('idle');
  };

  const openModal = (side: 'A' | 'B') => {
    playSound('click');
    setSelectingFor(side);
    setIsModalOpen(true);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-xl mx-auto px-6 w-full"
    >
      <div className="bg-white/10 backdrop-blur-lg rounded-[40px] p-8 shadow-[12px_12px_0px_0px_rgba(15,23,42,1)] border-4 border-slate-900 flex flex-col gap-4">
        <div className="flex justify-between items-center mb-2 px-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight italic -rotate-2">Swap Tokens</h2>
          <div className="flex gap-2">
            <button 
              onClick={toggleSound}
              className={`p-2.5 border-2 border-slate-900 rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all ${
                soundOn ? 'bg-amber-400 text-slate-900' : 'bg-white/10 text-white'
              }`}
              title={soundOn ? 'Sound Effects: Mute' : 'Sound Effects: Unmute'}
            >
              {soundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => playSound('click')}
              className="p-2.5 bg-white/10 backdrop-blur-md border-2 border-slate-900 rounded-xl shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all text-white"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-2 mb-2 px-1">
          {[25, 50, 75, 100].map(p => (
            <button 
              key={p}
              onClick={() => {
                playSound('select');
                handlePercentageSelect(p);
              }}
              className="text-[10px] font-black bg-white/40 backdrop-blur-sm border-2 border-slate-900 text-slate-900 px-3 py-1 rounded-xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none active:scale-95 transition-all"
            >
              {p === 100 ? 'MAX' : `${p}%`}
            </button>
          ))}
        </div>

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div 
            key={tokenA.symbol}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <TokenInput 
              label="Sell" 
              token={tokenA} 
              value={amountA} 
              onChange={(v) => {
                setAmountA(v);
                if (swapStatus === 'success' || swapStatus === 'error') setSwapStatus('idle');
              }} 
              onSelectToken={() => openModal('A')}
              balance={displayBalanceA}
            />
          </motion.div>
        </AnimatePresence>

        <div className="relative h-2 flex items-center justify-center -my-3 z-10">
          <motion.button 
            onClick={swapTokens}
            whileHover={{ scale: 1.1, rotate: 180 }}
            whileTap={{ scale: 0.9, rotate: 360 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            className="bg-yellow-400 border-4 border-slate-900 p-3 rounded-2xl text-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] active:shadow-none transition-shadow group"
          >
            <ArrowDownUp className="w-6 h-6 stroke-[3]" />
          </motion.button>
        </div>

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div 
            key={tokenB.symbol}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <TokenInput 
              label="Buy" 
              token={tokenB} 
              value={amountB} 
              onChange={(v) => {
                setAmountB(v);
                if (swapStatus === 'success' || swapStatus === 'error') setSwapStatus('idle');
              }} 
              onSelectToken={() => openModal('B')}
              balance={displayBalanceB}
              isLoading={isQuoting}
            />
          </motion.div>
        </AnimatePresence>

        <div className="mt-4 space-y-3 px-1 mb-6">
          <div className="flex justify-between items-center text-sm">
            <span className="font-bold text-slate-900 uppercase tracking-widest text-[10px] flex items-center gap-1">
              Estimated Gas <Droplets className="w-3 h-3" />
            </span>
            <span className="font-black text-slate-900">
              {(() => {
                if (estimatedGas === null || gasPrice === null) return '~ 0.00 MON';
                try {
                  const fee = BigInt(estimatedGas) * BigInt(gasPrice);
                  return formatUnits(fee, 18).slice(0, 8) + ' MON';
                } catch (e) {
                  return '~ 0.00 MON';
                }
              })()}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-bold text-slate-900 uppercase tracking-widest text-[10px] flex items-center gap-1">
              Slippage <Info className="w-3 h-3" />
            </span>
            <div className="flex gap-1.5 p-1 bg-white/10 backdrop-blur-md rounded-xl border-2 border-slate-900">
              {['0.1', '0.5', '1.0'].map(val => (
                <button 
                  key={val}
                  onClick={() => {
                    playSound('click');
                    setSlippage(val);
                  }}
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

        <motion.button 
          onClick={() => {
            playSound('click');
            if (isConnected) {
              handleSwap();
            }
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          animate={swapStatus === 'success' ? { 
            backgroundColor: '#10b981', 
            scale: [1, 1.05, 1],
            transition: { duration: 0.3 }
          } : swapStatus === 'error' ? { 
             x: [0, -4, 4, -4, 4, 0],
             transition: { duration: 0.4 }
          } : {}}
          disabled={isConnected && (!amountA || !amountB || isQuoting || swapStatus === 'approving' || swapStatus === 'swapping')}
          className={`w-full bg-orange-500 text-slate-900 border-4 border-slate-900 py-5 rounded-[40px] font-black text-2xl tracking-tight shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={getButtonText()}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="inline-block"
            >
              {getButtonText()}
            </motion.span>
          </AnimatePresence>
        </motion.button>

        {txHash && (
          <div className="text-center mt-2">
            <a 
              href={`https://monadvision.com/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-black text-slate-900 bg-emerald-100 border-2 border-slate-900 px-4 py-2 rounded-xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] inline-flex items-center gap-2 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
            >
              View Transaction <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
      </div>

      <TokenSelectorModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onSelect={handleSelectToken}
        excludeToken={selectingFor === 'A' ? tokenB : tokenA}
        address={address as `0x${string}`}
      />
    </motion.div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('swap');
  const [bgLoaded, setBgLoaded] = useState(false);

  return (
    <div className="h-screen w-screen font-sans selection:bg-fuchsia-500 selection:text-white overflow-hidden flex flex-col relative bg-slate-950">
      {/* Background Image */}
      <img
        src="/look_at_these_202604250051.jpeg"
        alt="Background"
        onLoad={() => setBgLoaded(true)}
        className={`fixed inset-0 w-full h-full object-cover pointer-events-none z-0 brightness-[0.85] contrast-[1.15] saturate-[1.1] transition-opacity duration-1000 ${bgLoaded ? 'opacity-100' : 'opacity-0'}`}
      />

      <AnimatePresence>
        {bgLoaded && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col h-full w-full relative z-10"
          >
            <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

            <main className="relative flex-1 flex flex-col items-center justify-center py-20 overflow-hidden w-full">
              <SwapPage />
            </main>

            {/* Floating OpenSea Link in the Bottom Right */}
            <motion.a
              href="https://opensea.io/collection/the-10k-squad-350905768"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playSound('click')}
              whileHover={{ scale: 1.1, rotate: 3 }}
              whileTap={{ scale: 0.9 }}
              title="View The 10K Squad Collection on OpenSea"
              aria-label="View The 10K Squad Collection on OpenSea"
              className="fixed bottom-6 right-6 z-50 flex items-center justify-center bg-white border-4 border-slate-900 p-3 rounded-2xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:scale-95 transition-all group"
            >
              <svg className="w-6 h-6 fill-[#2081E2] group-hover:animate-pulse" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <title>OpenSea</title>
                <path d="M12 0C5.374 0 0 5.374 0 12s5.374 12 12 12 12-5.374 12-12S18.629 0 12 0ZM5.92 12.403l.051-.081 3.123-4.884a.107.107 0 0 1 .187.014c.52 1.169.972 2.623.76 3.528-.088.372-.335.876-.614 1.342a2.405 2.405 0 0 1-.117.199.106.106 0 0 1-.09.045H6.013a.106.106 0 0 1-.091-.163zm13.914 1.68a.109.109 0 0 1-.065.101c-.243.103-1.07.485-1.414.962-.878 1.222-1.548 2.97-3.048 2.97H9.053a4.019 4.019 0 0 1-4.013-4.028v-.072c0-.058.048-.106.108-.106h3.485c.07 0 .12.063.115.132-.026.226.017.459.125.67.206.42.636.682 1.099.682h1.726v-1.347H9.99a.11.11 0 0 1-.089-.173l.063-.09c.16-.231.391-.586.621-.992.156-.274.308-.566.43-.86.024-.052.043-.107.065-.16.033-.094.067-.182.091-.269a4.57 4.57 0 0 0 .065-.223c.057-.25.081-.514.081-.787 0-.108-.004-.221-.014-.327-.005-.117-.02-.235-.034-.352a3.415 3.415 0 0 0-.048-.312 6.494 6.494 0 0 0-.098-.468l-.014-.06c-.03-.108-.056-.21-.09-.317a11.824 11.824 0 0 0-.328-.972 5.212 5.212 0 0 0-.142-.355c-.072-.178-.146-.339-.213-.49a3.564 3.564 0 0 1-.094-.197 4.658 4.658 0 0 0-.103-.213c-.024-.053-.053-.104-.072-.152l-.211-.388c-.029-.053.019-.118.077-.101l1.32.357h.01l.173.05.192.054.07.019v-.783c0-.379.302-.686.679-.686a.66.66 0 0 1 .477.202.69.69 0 0 1 .2.484V6.65l.141.039c.01.005.022.01.031.017.034.024.084.062.147.11.05.038.103.086.165.137a10.351 10.351 0 0 1 .574.504c.214.199.454.432.684.691.065.074.127.146.192.226.062.079.132.156.19.232.079.104.16.212.235.324.033.053.074.108.105.161.096.142.178.288.257.435.034.067.067.141.096.213.089.197.159.396.202.598a.65.65 0 0 1 .029.132v.01c.014.057.019.12.024.184a2.057 2.057 0 0 1-.106.874c-.031.084-.06.17-.098.254-.075.17-.161.343-.264.502-.034.06-.075.122-.113.182-.043.063-.089.123-.127.18a3.89 3.89 0 0 1-.173.221c-.053.072-.106.144-.166.209-.081.098-.16.19-.245.278-.048.058-.1.118-.156.17-.052.06-.108.113-.156.161-.084.084-.15.147-.208.202l-.137.122a.102.102 0 0 1-.072.03h-1.051v1.346h1.322c.295 0 .576-.104.804-.298.077-.067.415-.36.816-.802a.094.094 0 0 1 .05-.03l3.65-1.057a.108.108 0 0 1 .138.103z"/>
              </svg>
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>

      {!bgLoaded && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950">
           <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
        </div>
      )}
    </div>
  );
}
