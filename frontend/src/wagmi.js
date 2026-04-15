import { http, createConfig } from 'wagmi';
import { sepolia, bscTestnet } from 'wagmi/chains';
import { getDefaultConfig } from 'connectkit';
export const config = createConfig(getDefaultConfig({
    // Your Alchemy/Infura/CloudWalletConnect project ID
    walletConnectProjectId: "your-project-id",
    chains: [sepolia, bscTestnet],
    transports: {
        [sepolia.id]: http(),
        [bscTestnet.id]: http(),
    },
    // Required App Meta Data
    appName: "PDPD Presale",
    // Optional App Meta Data
    appDescription: "Purchase PDPD tokens during the official presale event.",
    appUrl: "https://pdpd-presale.com", // your app's url
    appIcon: "https://pdpd-presale.com/logo.png", // your app's icon, no bigger than 1024x1024px (png, jpg, or svg)
}));
//# sourceMappingURL=wagmi.js.map