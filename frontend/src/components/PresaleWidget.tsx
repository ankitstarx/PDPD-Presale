import { useState, useMemo } from 'react';
import { 
  useAccount, 
  useReadContract, 
  useWriteContract, 
  useChainId,
  usePublicClient
} from 'wagmi';
import { parseUnits, formatUnits } from 'viem';
import { Wallet, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { PRESALE_ABI, ERC20_ABI, ADDRESSES, USDT_DECIMALS, TOKEN_DECIMALS } from '../constants';

const DEFAULT_PRICE = parseUnits('1000', TOKEN_DECIMALS);

function formatTokenAmount(value: string) {
  const [whole = '0', fraction = ''] = value.split('.');
  const formattedWhole = BigInt(whole || '0').toLocaleString();
  const trimmedFraction = fraction.replace(/0+$/, '').slice(0, 4);

  return trimmedFraction ? `${formattedWhole}.${trimmedFraction}` : formattedWhole;
}

function getErrorMessage(err: unknown) {
  const error = err as { shortMessage?: string; message?: string };
  const message = error.shortMessage || error.message || 'Transaction failed.';

  if (message.includes('Below minimum')) return 'Amount is below the presale minimum.';
  if (message.includes('Above maximum')) return 'Amount is above the presale maximum.';
  if (message.includes('Sale inactive')) return 'The presale is not active yet.';
  if (message.includes('Token paused')) return 'The PDPD token is currently paused.';
  if (message.includes('Blacklisted')) return 'This wallet is not eligible to buy.';
  if (message.includes('Insufficient liquidity')) return 'The presale contract does not have enough PDPD liquidity.';
  if (message.includes('User rejected')) return 'Transaction rejected in wallet.';

  return message;
}

export default function PresaleWidget() {
  const { isConnected, address } = useAccount();
  const chainId = useChainId();
  const [usdtAmount, setUsdtAmount] = useState<string>('');
  const [isApproving, setIsApproving] = useState(false);
  const [isBuying, setIsBuying] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [adminPrice, setAdminPrice] = useState<string>('');
  const [adminMinPurchase, setAdminMinPurchase] = useState<string>('');
  const [adminMaxPurchase, setAdminMaxPurchase] = useState<string>('');
  const [withdrawAddress, setWithdrawAddress] = useState<string>('');
  const [withdrawAmount, setWithdrawAmount] = useState<string>('');
  const [isAdminProcessing, setIsAdminProcessing] = useState(false);
  const [adminMessage, setAdminMessage] = useState<string | null>(null);

  const supportedAddresses = ADDRESSES[chainId as 1 | 56];
  const addresses = supportedAddresses || ADDRESSES[1];
  const isSupportedNetwork = !!supportedAddresses;
  const activeChainId = isSupportedNetwork ? (chainId as 1 | 56) : undefined;
  const publicClient = usePublicClient({ chainId: activeChainId });

  // -- Contract Reads --
  const { data: presaleData, refetch: refetchPresale } = useReadContract({
    chainId: activeChainId,
    address: addresses.presale as `0x${string}`,
    abi: PRESALE_ABI,
    functionName: 'totalSold',
    query: { enabled: isSupportedNetwork && !!addresses.presale }
  });

  const { data: owner, refetch: refetchOwner } = useReadContract({
    chainId: activeChainId,
    address: addresses.presale as `0x${string}`,
    abi: PRESALE_ABI,
    functionName: 'owner',
    query: { enabled: isSupportedNetwork && !!addresses.presale }
  });

  const { data: price, refetch: refetchPrice } = useReadContract({
    chainId: activeChainId,
    address: addresses.presale as `0x${string}`,
    abi: PRESALE_ABI,
    functionName: 'price',
    query: { enabled: isSupportedNetwork && !!addresses.presale }
  });

  const { data: saleActive, refetch: refetchSaleActive } = useReadContract({
    chainId: activeChainId,
    address: addresses.presale as `0x${string}`,
    abi: PRESALE_ABI,
    functionName: 'saleActive',
    query: { enabled: isSupportedNetwork && !!addresses.presale }
  });

  const { data: paused, refetch: refetchPaused } = useReadContract({
    chainId: activeChainId,
    address: addresses.presale as `0x${string}`,
    abi: PRESALE_ABI,
    functionName: 'paused',
    query: { enabled: isSupportedNetwork && !!addresses.presale }
  });

  const { data: minPurchase, refetch: refetchMinPurchase } = useReadContract({
    chainId: activeChainId,
    address: addresses.presale as `0x${string}`,
    abi: PRESALE_ABI,
    functionName: 'minPurchase',
    query: { enabled: isSupportedNetwork && !!addresses.presale }
  });

  const { data: maxPurchase, refetch: refetchMaxPurchase } = useReadContract({
    chainId: activeChainId,
    address: addresses.presale as `0x${string}`,
    abi: PRESALE_ABI,
    functionName: 'maxPurchase',
    query: { enabled: isSupportedNetwork && !!addresses.presale }
  });

  const { data: usdtBalance, refetch: refetchUsdtBalance } = useReadContract({
    chainId: activeChainId,
    address: addresses.usdt as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [address as `0x${string}`],
    query: { enabled: isSupportedNetwork && !!address }
  });

  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    chainId: activeChainId,
    address: addresses.usdt as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: [address as `0x${string}`, addresses.presale as `0x${string}`],
    query: { enabled: isSupportedNetwork && !!address && !!addresses.presale }
  });

  const isOwner = useMemo(() => {
    if (!address || !owner) return false;
    return address.toLowerCase() === String(owner).toLowerCase();
  }, [address, owner]);

  // -- Contract Writes --
  const { writeContractAsync } = useWriteContract();

  // -- Calculations --
  const parsedUsdtAmount = useMemo(() => {
    try {
      return usdtAmount ? parseUnits(usdtAmount, USDT_DECIMALS) : 0n;
    } catch {
      return 0n;
    }
  }, [usdtAmount]);

  const estimatedTokens = useMemo(() => {
    try {
      if (!usdtAmount || Number(usdtAmount) <= 0) return '0';

      const output = (parseUnits(usdtAmount, USDT_DECIMALS) * DEFAULT_PRICE) / BigInt(1e6);
      return formatTokenAmount(formatUnits(output, TOKEN_DECIMALS));
    } catch {
      return '0';
    }
  }, [usdtAmount]);

  const needsApproval = useMemo(() => {
    if (!allowance || !parsedUsdtAmount) return true;
    return BigInt(allowance) < BigInt(parsedUsdtAmount);
  }, [allowance, parsedUsdtAmount]);

  const formattedMinPurchase = useMemo(() => {
    return minPurchase ? Number(formatUnits(minPurchase, USDT_DECIMALS)).toLocaleString() : null;
  }, [minPurchase]);

  const formattedMaxPurchase = useMemo(() => {
    return maxPurchase ? Number(formatUnits(maxPurchase, USDT_DECIMALS)).toLocaleString() : null;
  }, [maxPurchase]);

  const purchaseBlocker = useMemo(() => {
    if (!isSupportedNetwork) return 'Switch to Ethereum or BSC Mainnet.';
    if (saleActive === undefined) return 'Loading sale status.';
    if (minPurchase === undefined || maxPurchase === undefined) return 'Loading purchase limits.';
    if (!saleActive) return 'The presale is not active yet.';
    if (paused) return 'The presale contract is paused.';
    if (parsedUsdtAmount === 0n) return 'Enter a USDT amount to continue.';
    if (minPurchase && parsedUsdtAmount < BigInt(minPurchase)) {
      return `Minimum purchase is ${formattedMinPurchase ?? formatUnits(minPurchase, USDT_DECIMALS)} USDT.`;
    }
    if (maxPurchase && parsedUsdtAmount > BigInt(maxPurchase)) {
      return `Maximum purchase is ${formattedMaxPurchase ?? formatUnits(maxPurchase, USDT_DECIMALS)} USDT.`;
    }
    if (usdtBalance && parsedUsdtAmount > BigInt(usdtBalance)) {
      return 'Insufficient USDT balance.';
    }

    return null;
  }, [formattedMaxPurchase, formattedMinPurchase, isSupportedNetwork, maxPurchase, minPurchase, parsedUsdtAmount, paused, saleActive, usdtBalance]);

  const saleStatusColor = saleActive === undefined ? 'bg-yellow-500' : saleActive ? 'bg-green-500' : 'bg-red-500';
  const saleStatusLabel = saleActive === undefined ? 'Loading' : saleActive ? 'Live' : 'Inactive';
  const networkLabel = activeChainId === 56 ? 'BSC Mainnet' : activeChainId === 1 ? 'Ethereum Mainnet' : 'Unsupported Network';
  const quickAmounts = ['1000', '2500', '5000'];

  const handleQuickAmount = (amount: string) => {
    setUsdtAmount(amount);
    setActionError(null);
    setActionMessage(null);
  };

  // -- Handlers --
  const handleAction = async () => {
    if (!address || purchaseBlocker || !publicClient) return;

    setActionError(null);
    setActionMessage(null);

    const submitBuy = async () => {
      setIsBuying(true);
      const hash = await writeContractAsync({
        address: addresses.presale as `0x${string}`,
        abi: PRESALE_ABI,
        functionName: 'buy',
        args: [parsedUsdtAmount],
      });
      setActionMessage('Purchase submitted. Waiting for confirmation...');
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status === 'reverted') throw new Error('Purchase reverted.');
      setUsdtAmount('');
      setActionMessage('Purchase complete. PDPD has been sent to your wallet.');
    };

    try {
      if (needsApproval) {
        setIsApproving(true);
        const hash = await writeContractAsync({
          address: addresses.usdt as `0x${string}`,
          abi: ERC20_ABI,
          functionName: 'approve',
          args: [addresses.presale as `0x${string}`, parsedUsdtAmount],
        });
        setActionMessage('Approval submitted. Waiting for confirmation...');
        const receipt = await publicClient.waitForTransactionReceipt({ hash });
        if (receipt.status === 'reverted') throw new Error('Approval reverted.');
        await refetchAllowance();
        setIsApproving(false);
        setActionMessage('Approval confirmed. Submitting purchase...');
      }

      await submitBuy();
    } catch (err) {
      console.error("Action Failed:", err);
      setActionError(getErrorMessage(err));
      setActionMessage(null);
    } finally {
      setIsApproving(false);
      setIsBuying(false);
      await Promise.all([refetchAllowance(), refetchPresale(), refetchUsdtBalance()]);
    }
  };

  const refreshAdminState = async () => {
    await Promise.all([
      refetchSaleActive?.(),
      refetchPaused?.(),
      refetchPrice?.(),
      refetchMinPurchase?.(),
      refetchMaxPurchase?.(),
      refetchOwner?.(),
      refetchPresale?.(),
    ]);
  };

  const handleAdminAction = async (action: () => Promise<unknown>, successMessage: string) => {
    setIsAdminProcessing(true);
    setAdminMessage(null);

    try {
      await action();
      setAdminMessage(successMessage);
      await refreshAdminState();
    } catch (err) {
      console.error("Admin Action Failed:", err);
      setAdminMessage('Admin transaction failed.');
    } finally {
      setIsAdminProcessing(false);
    }
  };

  const handleToggleSale = async () => {
    if (saleActive === undefined) return;
    await handleAdminAction(async () => {
      await writeContractAsync({
        address: addresses.presale as `0x${string}`,
        abi: PRESALE_ABI,
        functionName: 'setSaleActive',
        args: [!saleActive],
      });
    }, saleActive ? 'Sale paused.' : 'Sale activated.');
  };

  const handleTogglePause = async () => {
    await handleAdminAction(async () => {
      await writeContractAsync({
        address: addresses.presale as `0x${string}`,
        abi: PRESALE_ABI,
        functionName: paused ? 'unpause' : 'pause',
      });
    }, paused ? 'Contract unpaused.' : 'Contract paused.');
  };

  const handleUpdatePrice = async () => {
    if (!adminPrice) return;
    const parsedPrice = parseUnits(adminPrice, TOKEN_DECIMALS);

    await handleAdminAction(async () => {
      await writeContractAsync({
        address: addresses.presale as `0x${string}`,
        abi: PRESALE_ABI,
        functionName: 'setPrice',
        args: [parsedPrice],
      });
    }, 'Price updated.');
  };

  const handleUpdateLimits = async () => {
    if (!adminMinPurchase || !adminMaxPurchase) return;

    const parsedMin = parseUnits(adminMinPurchase, USDT_DECIMALS);
    const parsedMax = parseUnits(adminMaxPurchase, USDT_DECIMALS);

    await handleAdminAction(async () => {
      await writeContractAsync({
        address: addresses.presale as `0x${string}`,
        abi: PRESALE_ABI,
        functionName: 'setPurchaseLimits',
        args: [parsedMin, parsedMax],
      });
    }, 'Purchase limits updated.');
  };

  const handleWithdrawUnsold = async () => {
    if (!withdrawAddress || !withdrawAmount) return;

    const parsedWithdrawAmount = parseUnits(withdrawAmount, TOKEN_DECIMALS);

    await handleAdminAction(async () => {
      await writeContractAsync({
        address: addresses.presale as `0x${string}`,
        abi: PRESALE_ABI,
        functionName: 'withdrawUnsold',
        args: [withdrawAddress as `0x${string}`, parsedWithdrawAmount],
      });
    }, 'Unsold tokens withdrawn.');
  };

  if (!isConnected) {
    return (
      <div className="surface p-6 md:p-8 flex flex-col justify-between gap-8 w-full">
        <div className="flex items-start justify-between gap-6">
          <div>
            <div className="kicker">Wallet Required</div>
            <h2 className="mt-4 text-3xl md:text-4xl font-black text-white tracking-tight">Connect to enter the presale.</h2>
          </div>
          <div className="w-12 h-12 rounded-xl border border-brand-red/30 bg-brand-red/10 flex items-center justify-center text-brand-red shrink-0">
            <Wallet size={24} />
          </div>
        </div>
        <p className="max-w-xl text-gray-300 leading-relaxed">
          Connect a supported wallet to view your balance, approve USDT, and complete a PDPD purchase.
        </p>
      </div>
    );
  }

  return (
    <div className="surface p-6 md:p-8 w-full space-y-6 relative overflow-hidden">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="kicker">Presale Order</div>
          <h2 className="mt-3 text-3xl md:text-4xl font-black text-white tracking-tight">Purchase PDPD</h2>
          <p className="mt-3 max-w-2xl text-gray-300 leading-relaxed">
            Enter the USDT amount, approve spending if needed, then confirm the purchase from your wallet.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="info-chip">{networkLabel}</span>
            <span className="info-chip">Rate: 1000 PDPD / USDT</span>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 self-start">
          <div className={`w-2 h-2 rounded-full ${saleStatusColor}`} />
          <span className="text-sm font-bold text-white uppercase">
            {saleStatusLabel}
          </span>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:items-end">
        <div className="space-y-3">
          <div className="flex flex-wrap justify-between gap-2 text-sm font-medium">
            <label className="text-gray-400">Amount (USDT)</label>
            <span className="text-gray-500">Balance: {usdtBalance ? Number(formatUnits(usdtBalance, USDT_DECIMALS)).toLocaleString() : '0'}</span>
          </div>
          
          <div className="relative group">
            <input 
              type="number" 
              placeholder="0.00"
              className="input-field w-full pr-16"
              value={usdtAmount}
              onChange={(e) => {
                setUsdtAmount(e.target.value);
                setActionError(null);
                setActionMessage(null);
              }}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">
              USDT
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {quickAmounts.map((amount) => (
              <button
                key={amount}
                type="button"
                className="quick-chip"
                onClick={() => handleQuickAmount(amount)}
              >
                {amount} USDT
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-center xl:pb-4">
            <ArrowRight className="text-gray-600 rotate-90 xl:rotate-0" size={20} />
        </div>

        <div className="space-y-3">
          <label className="text-gray-400 text-sm font-medium">Receive (PDPD)</label>
          <div className="w-full min-h-[58px] rounded-xl border border-brand-line bg-black/30 px-4 py-3 flex items-center justify-between gap-4">
            <span className="text-2xl font-black text-white">{estimatedTokens}</span>
            <span className="text-gray-500 font-bold">PDPD</span>
          </div>
          <div className="text-xs text-gray-500">Quote rate: 1000 PDPD per 1 USDT</div>
        </div>
      </div>

      <button 
        className="btn-primary w-full h-16 text-lg flex items-center justify-center gap-3 relative overflow-hidden"
        onClick={handleAction}
        disabled={!!purchaseBlocker || isApproving || isBuying}
      >
        {isApproving ? (
          <>
            <Loader2 className="animate-spin" />
            Approving USDT...
          </>
        ) : isBuying ? (
          <>
            <Loader2 className="animate-spin" />
            Buying PDPD...
          </>
        ) : (
          <>
            {needsApproval ? 'Approve and Buy PDPD' : 'Buy PDPD Tokens'}
          </>
        )}
      </button>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="surface-subtle p-5">
          <div className="text-gray-500 text-xs font-bold uppercase">Total Sold</div>
          <div className="text-white font-black text-lg">
            {presaleData ? Number(formatUnits(presaleData, TOKEN_DECIMALS)).toLocaleString() : '0'}
          </div>
        </div>
        <div className="surface-subtle p-5">
          <div className="text-gray-500 text-xs font-bold uppercase">Purchase Range</div>
          <div className="text-white font-black text-lg">
            {formattedMinPurchase && formattedMaxPurchase
              ? `${formattedMinPurchase} - ${formattedMaxPurchase} USDT`
              : 'Loading terms'}
          </div>
        </div>
      </div>

      {isOwner && (
        <div className="grid gap-4 border-t border-white/10 pt-6 lg:grid-cols-2">
          <div className="surface-subtle p-5 lg:col-span-2">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="text-brand-red text-xs uppercase font-bold mb-2">Owner Address</div>
                <div className="text-white text-sm font-mono">
                  {owner ? `${String(owner).slice(0, 10)}...${String(owner).slice(-8)}` : 'Loading...'}
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-2">
                  <div className={`w-2 h-2 rounded-full ${saleStatusColor}`} />
                  <span className="text-xs text-gray-400">Sale: <span className="text-white font-semibold">{saleStatusLabel}</span></span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-2">
                  <div className={`w-2 h-2 rounded-full ${paused ? 'bg-yellow-500' : 'bg-green-500'}`} />
                  <span className="text-xs text-gray-400">Contract: <span className="text-white font-semibold">{paused ? 'Paused' : 'Active'}</span></span>
                </div>
              </div>
            </div>
          </div>

          <div className="surface-subtle p-5">
            <h3 className="text-sm font-bold uppercase text-white mb-4">Sale Controls</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                className={`w-full h-14 text-sm font-bold rounded-lg transition-colors ${
                  saleActive 
                    ? 'bg-red-600 hover:bg-red-700 text-white border-2 border-red-500' 
                    : 'bg-green-600 hover:bg-green-700 text-white border-2 border-green-500'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
                onClick={handleToggleSale}
                disabled={isAdminProcessing || saleActive === undefined}
              >
                {saleActive ? 'Deactivate' : 'Activate'}
              </button>
              <button
                className={`w-full h-14 text-sm font-bold rounded-lg transition-colors ${
                  paused 
                    ? 'bg-yellow-600 hover:bg-yellow-700 text-white border-2 border-yellow-500' 
                    : 'bg-zinc-700 hover:bg-zinc-600 text-white border-2 border-zinc-600'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
                onClick={handleTogglePause}
                disabled={isAdminProcessing || paused === undefined}
              >
                {paused ? 'Unpause' : 'Pause'}
              </button>
            </div>
          </div>

          <div className="surface-subtle p-5">
            <h3 className="text-sm font-bold uppercase text-white mb-4">Price Management</h3>
            <div className="grid gap-3">
              <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                <div className="text-gray-500 text-xs uppercase font-bold mb-2">Current Price</div>
                <div className="text-white font-black text-2xl">{price ? formatUnits(price, TOKEN_DECIMALS) : '-'}</div>
              </div>
              <div>
                <label className="text-gray-400 text-xs uppercase font-semibold block mb-2">New Price (PDPD per USDT)</label>
                <input
                  type="number"
                  min="1"
                  className="input-field w-full"
                  placeholder={price ? formatUnits(price, TOKEN_DECIMALS) : 'e.g. 1000'}
                  value={adminPrice}
                  onChange={(e) => setAdminPrice(e.target.value)}
                />
              </div>
              <button
                className="w-full h-12 text-sm font-bold bg-zinc-100 hover:bg-white text-black rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleUpdatePrice}
                disabled={isAdminProcessing || !adminPrice}
              >
                Update Price
              </button>
            </div>
          </div>

          <div className="surface-subtle p-5">
            <h3 className="text-sm font-bold uppercase text-white mb-4">Purchase Limits</h3>
            <div className="grid gap-4 mb-4">
              <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                <div className="text-gray-500 text-xs uppercase font-bold mb-2">Min Purchase</div>
                <div className="text-white font-black text-xl">{minPurchase ? Number(formatUnits(minPurchase, USDT_DECIMALS)).toLocaleString() : '-'} USDT</div>
              </div>
              <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                <div className="text-gray-500 text-xs uppercase font-bold mb-2">Max Purchase</div>
                <div className="text-white font-black text-xl">{maxPurchase ? Number(formatUnits(maxPurchase, USDT_DECIMALS)).toLocaleString() : '-'} USDT</div>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-gray-400 text-xs uppercase font-semibold block mb-2">Min USDT</label>
                <input
                  type="number"
                  min="0"
                  className="input-field w-full"
                  placeholder={minPurchase ? Number(formatUnits(minPurchase, USDT_DECIMALS)).toString() : '1000'}
                  value={adminMinPurchase}
                  onChange={(e) => setAdminMinPurchase(e.target.value)}
                />
              </div>
              <div>
                <label className="text-gray-400 text-xs uppercase font-semibold block mb-2">Max USDT</label>
                <input
                  type="number"
                  min="0"
                  className="input-field w-full"
                  placeholder={maxPurchase ? Number(formatUnits(maxPurchase, USDT_DECIMALS)).toString() : '10000'}
                  value={adminMaxPurchase}
                  onChange={(e) => setAdminMaxPurchase(e.target.value)}
                />
              </div>
            </div>
            <button
              className="w-full h-12 text-sm font-bold bg-zinc-100 hover:bg-white text-black rounded-lg transition-colors mt-3 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleUpdateLimits}
              disabled={isAdminProcessing || !adminMinPurchase || !adminMaxPurchase}
            >
              Update Limits
            </button>
          </div>

          <div className="surface-subtle p-5 lg:col-span-2">
            <h3 className="text-sm font-bold uppercase text-white mb-4">Withdraw Unsold</h3>
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)_auto] lg:items-end">
              <div>
                <label className="text-gray-400 text-xs uppercase font-semibold block mb-2">Recipient Address</label>
                <input
                  type="text"
                  className="input-field w-full font-mono text-sm"
                  placeholder="0x..."
                  value={withdrawAddress}
                  onChange={(e) => setWithdrawAddress(e.target.value)}
                />
              </div>
              <div>
                <label className="text-gray-400 text-xs uppercase font-semibold block mb-2">Amount (PDPD)</label>
                <input
                  type="number"
                  min="0"
                  className="input-field w-full"
                  placeholder="1000"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                />
              </div>
              <button
                className="w-full h-12 px-6 text-sm font-bold bg-zinc-100 hover:bg-white text-black rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleWithdrawUnsold}
                disabled={isAdminProcessing || !withdrawAddress || !withdrawAmount}
              >
                Withdraw Tokens
              </button>
            </div>
          </div>

          {adminMessage && (
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/40 lg:col-span-2">
              <div className="text-sm text-green-300 font-semibold">Success: {adminMessage}</div>
            </div>
          )}
        </div>
      )}

      {purchaseBlocker && (
        <div className="flex items-center gap-2 justify-center p-3 text-red-300 text-xs font-bold uppercase bg-red-500/10 border border-red-400/20 rounded-xl">
          <AlertCircle size={14} />
          {purchaseBlocker}
        </div>
      )}

      {actionError && (
        <div className="flex items-center gap-2 justify-center p-3 text-red-200 text-sm font-semibold bg-red-500/10 border border-red-400/20 rounded-xl">
          <AlertCircle size={16} />
          {actionError}
        </div>
      )}

      {actionMessage && (
        <div className="p-3 text-green-200 text-sm font-semibold bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
          {actionMessage}
        </div>
      )}
    </div>
  );
}
