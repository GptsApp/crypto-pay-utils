/**
 * crypto-pay-utils - Utility functions for crypto payment integration
 * @see https://cryptopayhub.net for guides and comparisons
 */

const SUPPORTED_CURRENCIES = {
  BTC: { name: 'Bitcoin', decimals: 8, addressRegex: /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,62}$/ },
  ETH: { name: 'Ethereum', decimals: 18, addressRegex: /^0x[a-fA-F0-9]{40}$/ },
  USDT: { name: 'Tether', decimals: 6, addressRegex: /^(0x[a-fA-F0-9]{40}|T[a-zA-Z0-9]{33})$/ },
  USDC: { name: 'USD Coin', decimals: 6, addressRegex: /^0x[a-fA-F0-9]{40}$/ },
  LTC: { name: 'Litecoin', decimals: 8, addressRegex: /^[LM3][a-km-zA-HJ-NP-Z1-9]{26,33}$/ },
  XRP: { name: 'Ripple', decimals: 6, addressRegex: /^r[0-9a-zA-Z]{24,34}$/ },
  DOGE: { name: 'Dogecoin', decimals: 8, addressRegex: /^D{1}[5-9A-HJ-NP-U]{1}[1-9A-HJ-NP-Za-km-z]{32}$/ },
  SOL: { name: 'Solana', decimals: 9, addressRegex: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/ },
  TRX: { name: 'Tron', decimals: 6, addressRegex: /^T[a-zA-Z0-9]{33}$/ },
};

/**
 * Validate a cryptocurrency wallet address
 * @param {string} address - Wallet address to validate
 * @param {string} currency - Currency code (BTC, ETH, etc.)
 * @returns {{ valid: boolean, currency: string, network?: string }}
 */
function validateAddress(address, currency) {
  if (!address || typeof address !== 'string') {
    return { valid: false, currency, error: 'Invalid address format' };
  }
  
  const curr = SUPPORTED_CURRENCIES[currency?.toUpperCase()];
  if (!curr) {
    return { valid: false, currency, error: `Unsupported currency: ${currency}` };
  }
  
  const valid = curr.addressRegex.test(address.trim());
  return { valid, currency: currency.toUpperCase(), ...(valid ? {} : { error: 'Address does not match expected format' }) };
}

/**
 * Auto-detect cryptocurrency from address format
 * @param {string} address - Wallet address
 * @returns {{ currency: string, name: string } | null}
 */
function detectCurrency(address) {
  if (!address) return null;
  address = address.trim();
  
  for (const [code, info] of Object.entries(SUPPORTED_CURRENCIES)) {
    if (info.addressRegex.test(address)) {
      return { currency: code, name: info.name };
    }
  }
  return null;
}

/**
 * Format cryptocurrency amount with proper decimal places
 * @param {number|string} amount - Raw amount
 * @param {string} currency - Currency code
 * @param {object} options - { locale, minimumFractionDigits, maximumFractionDigits }
 * @returns {string}
 */
function formatAmount(amount, currency, options = {}) {
  const curr = SUPPORTED_CURRENCIES[currency?.toUpperCase()];
  const decimals = curr ? curr.decimals : 8;
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (isNaN(num)) return '0';
  
  const maxDecimals = options.maximumFractionDigits ?? Math.min(decimals, 8);
  const minDecimals = options.minimumFractionDigits ?? 2;
  
  return num.toLocaleString(options.locale || 'en-US', {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  });
}

/**
 * Generate a cryptocurrency payment URI (BIP-21 for Bitcoin, EIP-681 for Ethereum)
 * @param {string} address - Receiving address
 * @param {string} currency - Currency code
 * @param {object} params - { amount, label, message }
 * @returns {string}
 */
function generatePaymentURI(address, currency, params = {}) {
  const code = currency?.toUpperCase();
  let uri;
  
  switch (code) {
    case 'BTC':
      uri = `bitcoin:${address}`;
      break;
    case 'ETH':
      uri = `ethereum:${address}`;
      break;
    case 'LTC':
      uri = `litecoin:${address}`;
      break;
    case 'DOGE':
      uri = `dogecoin:${address}`;
      break;
    default:
      uri = `${(code || 'crypto').toLowerCase()}:${address}`;
  }
  
  const queryParts = [];
  if (params.amount) queryParts.push(`amount=${params.amount}`);
  if (params.label) queryParts.push(`label=${encodeURIComponent(params.label)}`);
  if (params.message) queryParts.push(`message=${encodeURIComponent(params.message)}`);
  
  if (queryParts.length > 0) {
    uri += '?' + queryParts.join('&');
  }
  
  return uri;
}

/**
 * Calculate network fee estimate (simplified)
 * @param {string} currency - Currency code
 * @param {string} priority - 'low' | 'medium' | 'high'
 * @returns {{ estimatedFee: string, unit: string, confirmationTime: string }}
 */
function estimateFee(currency, priority = 'medium') {
  const fees = {
    BTC: { low: '0.00001', medium: '0.00005', high: '0.0002', unit: 'BTC', times: { low: '~60 min', medium: '~30 min', high: '~10 min' } },
    ETH: { low: '0.001', medium: '0.003', high: '0.01', unit: 'ETH', times: { low: '~5 min', medium: '~2 min', high: '~30 sec' } },
    LTC: { low: '0.0001', medium: '0.001', high: '0.005', unit: 'LTC', times: { low: '~10 min', medium: '~5 min', high: '~2 min' } },
    SOL: { low: '0.000005', medium: '0.000005', high: '0.000005', unit: 'SOL', times: { low: '~1 sec', medium: '~1 sec', high: '~1 sec' } },
    TRX: { low: '0', medium: '0', high: '0', unit: 'TRX', times: { low: '~3 sec', medium: '~3 sec', high: '~3 sec' } },
  };
  
  const fee = fees[currency?.toUpperCase()];
  if (!fee) return { estimatedFee: 'unknown', unit: currency || '?', confirmationTime: 'unknown' };
  
  return {
    estimatedFee: fee[priority] || fee.medium,
    unit: fee.unit,
    confirmationTime: fee.times[priority] || fee.times.medium,
  };
}

/**
 * Get list of supported currencies
 * @returns {Array<{ code: string, name: string, decimals: number }>}
 */
function getSupportedCurrencies() {
  return Object.entries(SUPPORTED_CURRENCIES).map(([code, info]) => ({
    code,
    name: info.name,
    decimals: info.decimals,
  }));
}

module.exports = {
  validateAddress,
  detectCurrency,
  formatAmount,
  generatePaymentURI,
  estimateFee,
  getSupportedCurrencies,
  SUPPORTED_CURRENCIES,
};
