import { createConfig, http } from 'wagmi'
import { injected } from 'wagmi/connectors'

export const monadMainnet = {
  id: 143,
  name: 'Monad',
  nativeCurrency: { name: 'MON', symbol: 'MON', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://rpc.monad.xyz'] },
  },
  blockExplorers: {
    default: { name: 'MonadVision', url: 'https://monadvision.com' },
  },
} as const

export const config = createConfig({
  chains: [monadMainnet],
  connectors: [injected()],
  transports: { [monadMainnet.id]: http('https://rpc.monad.xyz') },
})
