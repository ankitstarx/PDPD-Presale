import { http, createConfig } from 'wagmi';
import { mainnet, bsc } from 'wagmi/chains';
import { getDefaultConfig } from 'connectkit';
const ETH_RPC_URL = import.meta.env.VITE_ETH_RPC_URL || 'https://ethereum-rpc.publicnode.com';
const BSC_RPC_URL = import.meta.env.VITE_BSC_RPC_URL || 'https://bsc-rpc.publicnode.com';
export const config = createConfig(getDefaultConfig({
    // Your Alchemy/Infura/CloudWalletConnect project ID
    walletConnectProjectId: "your-project-id",
    chains: [mainnet, bsc],
    transports: {
        [mainnet.id]: http(ETH_RPC_URL),
        [bsc.id]: http(BSC_RPC_URL),
    },
    // Required App Meta Data
    appName: "PDPD Presale",
    // Optional App Meta Data
    appDescription: "Purchase PDPD tokens during the official presale event.",
    appUrl: "https://pdpd-presale.com", // your app's url
    appIcon: "https://pdpd-presale.com/logo.png", // your app's icon, no bigger than 1024x1024px (png, jpg, or svg)
}));
//# sourceMappingURL=wagmi.js.map