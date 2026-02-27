# crypto-pay-utils

Lightweight utility functions for integrating cryptocurrency payments into your application. No dependencies, no API keys required.

For comprehensive guides on accepting crypto payments, visit **[CryptoPayHub](https://cryptopayhub.net)** — compare top payment gateways, read integration tutorials, and find the best solution for your business.

## Installation

```bash
npm install crypto-pay-utils
```

## Features

- 🔍 **Address Validation** — Validate BTC, ETH, USDT, SOL, TRX, and more
- 🔎 **Currency Detection** — Auto-detect cryptocurrency from address format
- 💰 **Amount Formatting** — Format crypto amounts with proper decimal places
- 🔗 **Payment URI Generation** — BIP-21 (Bitcoin) and EIP-681 (Ethereum) URIs
- ⛽ **Fee Estimation** — Quick network fee estimates by priority
- 📋 **Zero Dependencies** — Lightweight and fast

## Quick Start

```javascript
const { validateAddress, detectCurrency, formatAmount, generatePaymentURI } = require('crypto-pay-utils');

// Validate a Bitcoin address
const result = validateAddress('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', 'BTC');
console.log(result); // { valid: true, currency: 'BTC' }

// Auto-detect currency from address
const detected = detectCurrency('0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18');
console.log(detected); // { currency: 'ETH', name: 'Ethereum' }

// Format amount
console.log(formatAmount(0.00152, 'BTC')); // "0.00152"

// Generate payment URI
const uri = generatePaymentURI('bc1q...', 'BTC', { amount: '0.001', label: 'Coffee' });
console.log(uri); // "bitcoin:bc1q...?amount=0.001&label=Coffee"
```

## Supported Cryptocurrencies

| Currency | Code | Address Format |
|----------|------|---------------|
| Bitcoin | BTC | bc1..., 1..., 3... |
| Ethereum | ETH | 0x... |
| Tether | USDT | 0x... (ERC-20), T... (TRC-20) |
| USD Coin | USDC | 0x... |
| Litecoin | LTC | L..., M..., 3... |
| Ripple | XRP | r... |
| Dogecoin | DOGE | D... |
| Solana | SOL | Base58 |
| Tron | TRX | T... |

## Resources

- [Best Crypto Payment Gateways Compared](https://cryptopayhub.net) — Compare BitPay, CoinGate, NOWPayments, and more
- [How to Accept Crypto Payments](https://cryptopayhub.net/accept-crypto.html) — Step-by-step integration guide
- [Crypto Payment Gateway Without KYC](https://cryptopayhub.net/no-kyc.html) — Privacy-focused options

## License

MIT © [CryptoPayHub](https://cryptopayhub.net)
