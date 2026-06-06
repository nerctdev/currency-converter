/* =========================================================
   Currency Converter — Core Application
   Requirements: 70+ currencies, offline fallback, live rates,
   flip/swap, copy, auto-detect user currency
   ========================================================= */

/* ------------------------------------------
   CONFIG
   ------------------------------------------ */
const API_BASE = 'https://v6.exchangerate-api.com/v6'
const API_KEY = import.meta.env.VITE_EXCHANGE_RATE_API_KEY || ''
const FALLBACK_BASE = 'USD'

const CURRENCIES = {
  USD: 'US Dollar', EUR: 'Euro', GBP: 'British Pound', JPY: 'Japanese Yen',
  AUD: 'Australian Dollar', CAD: 'Canadian Dollar', CHF: 'Swiss Franc', CNY: 'Chinese Yuan',
  SEK: 'Swedish Krona', NZD: 'New Zealand Dollar', MXN: 'Mexican Peso', SGD: 'Singapore Dollar',
  HKD: 'Hong Kong Dollar', NOK: 'Norwegian Krone', KRW: 'South Korean Won', TRY: 'Turkish Lira',
  INR: 'Indian Rupee', RUB: 'Russian Ruble', BRL: 'Brazilian Real', ZAR: 'South African Rand',
  DKK: 'Danish Krone', PLN: 'Polish Zloty', TWD: 'Taiwan Dollar', THB: 'Thai Baht',
  MYR: 'Malaysian Ringgit', IDR: 'Indonesian Rupiah', PHP: 'Philippine Peso', CZK: 'Czech Koruna',
  ILS: 'Israeli Shekel', CLP: 'Chilean Peso', AED: 'UAE Dirham', SAR: 'Saudi Riyal',
  ARS: 'Argentine Peso', COP: 'Colombian Peso', EGP: 'Egyptian Pound', HUF: 'Hungarian Forint',
  RON: 'Romanian Leu', PEN: 'Peruvian Sol', VND: 'Vietnamese Dong', NGN: 'Nigerian Naira',
  PKR: 'Pakistani Rupee', BDT: 'Bangladeshi Taka', KES: 'Kenyan Shilling', UAH: 'Ukrainian Hryvnia',
  DZD: 'Algerian Dinar', MAD: 'Moroccan Dirham', LKR: 'Sri Lankan Rupee', IQD: 'Iraqi Dinar',
  QAR: 'Qatari Riyal', KWD: 'Kuwaiti Dinar', BHD: 'Bahraini Dinar', OMR: 'Omani Rial',
  JOD: 'Jordanian Dinar', BGN: 'Bulgarian Lev', HRK: 'Croatian Kuna', ISK: 'Icelandic Krona',
  GHS: 'Ghanaian Cedi', TZS: 'Tanzanian Shilling', UGX: 'Ugandan Shilling', XCD: 'East Caribbean Dollar',
}

const REGION_TO_CURRENCY = {
  US: 'USD', GB: 'GBP', JP: 'JPY', CN: 'CNY', HK: 'HKD', SG: 'SGD',
  KR: 'KRW', IN: 'INR', BR: 'BRL', ZA: 'ZAR', MX: 'MXN', AU: 'AUD',
  CA: 'CAD', NZ: 'NZD', CH: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK',
  RU: 'RUB', TR: 'TRY', TW: 'TWD', TH: 'THB', MY: 'MYR', ID: 'IDR',
  PH: 'PHP', CZ: 'CZK', IL: 'ILS', CL: 'CLP', AE: 'AED', SA: 'SAR',
  AR: 'ARS', CO: 'COP', EG: 'EGP', HU: 'HUF', RO: 'RON', PE: 'PEN',
  VN: 'VND', NG: 'NGN', PK: 'PKR', BD: 'BDT', KE: 'KES', UA: 'UAH',
  DZ: 'DZD', MA: 'MAD', LK: 'LKR', IQ: 'IQD', QA: 'QAR', KW: 'KWD',
  BH: 'BHD', OM: 'OMR', JO: 'JOD', BG: 'BGN', HR: 'HRK', IS: 'ISK',
  GH: 'GHS', TZ: 'TZS', UG: 'UGX', DE: 'EUR', FR: 'EUR', IT: 'EUR',
  ES: 'EUR', NL: 'EUR', BE: 'EUR', AT: 'EUR', IE: 'EUR', PT: 'EUR',
  FI: 'EUR', GR: 'EUR', SK: 'EUR', SI: 'EUR', EE: 'EUR', LV: 'EUR',
  LT: 'EUR', LU: 'EUR', MT: 'EUR', CY: 'EUR',
}

const FALLBACK_RATES = {
  USD: 1, EUR: 0.92, GBP: 0.79, JPY: 149.5, AUD: 1.54, CAD: 1.36,
  CHF: 0.88, CNY: 7.24, SEK: 10.45, NZD: 1.64, MXN: 17.25, SGD: 1.34,
  HKD: 7.82, NOK: 10.65, KRW: 1320, TRY: 30.2, INR: 83.1, RUB: 89.5,
  BRL: 4.96, ZAR: 18.7, DKK: 6.88, PLN: 4.02, TWD: 31.8, THB: 35.8,
  MYR: 4.72, IDR: 15650, PHP: 56.2, CZK: 22.8, ILS: 3.66, CLP: 935,
  AED: 3.67, SAR: 3.75, ARS: 823, COP: 3920, EGP: 30.9, HUF: 351,
  RON: 4.58, PEN: 3.73, VND: 24650, NGN: 1480, PKR: 278, BDT: 109.5,
  KES: 144, UAH: 38.5, DZD: 134.5, MAD: 10.05, LKR: 311, IQD: 1310,
  QAR: 3.64, KWD: 0.308, BHD: 0.376, OMR: 0.385, JOD: 0.709, BGN: 1.80,
  HRK: 6.98, ISK: 137, GHS: 12.5, TZS: 2510, UGX: 3790, XCD: 2.70,
}

/* ------------------------------------------
   STATE
   ------------------------------------------ */
const state = {
  from: '',
  to: 'EUR',
  amount: '1',
  rates: null,
  lastUpdated: null,
  isLive: false,
  rateFlipped: false,
  cachedBase: '',
}

/* ------------------------------------------
   DOM REFS
   ------------------------------------------ */
const $ = (s) => document.querySelector(s)
const $$ = (s) => document.querySelectorAll(s)

const dom = {
  fromSelect: $('#from-currency'),
  toSelect: $('#to-currency'),
  amount: $('#amount'),
  resultValue: $('#result-value'),
  resultCurrency: $('#result-currency'),
  rateText: $('#rate-text'),
  updatedText: $('#updated-text'),
  statusDot: $('#status-dot'),
  statusText: $('#status-text'),
  swapBtn: $('#swap-btn'),
  rateDisplay: $('#rate-display'),
  copyBtn: $('#copy-btn'),
  copyText: $('#copy-text'),
  loading: $('#card-loading'),
  toast: $('#toast'),
}

/* ------------------------------------------
   UTILITY
   ------------------------------------------ */
function formatNum(n) {
  if (!Number.isFinite(n)) return '—'
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: n < 1 ? 6 : n < 100 ? 4 : 2,
    minimumFractionDigits: n < 1 ? 2 : 2,
  }).format(n)
}

function formatCompact(n) {
  if (!Number.isFinite(n)) return '—'
  return new Intl.NumberFormat('en-US', {
    maximumSignificantDigits: 6,
  }).format(n)
}

function parseAmount(s) {
  if (!s) return NaN
  // Strip commas, then validate: only digits, optional leading minus, optional single dot
  const cleaned = String(s).replace(/,/g, '').trim()
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return NaN
  return parseFloat(cleaned)
}

function detectUserCurrency() {
  try {
    const locale = navigator.language || 'en-US'
    const region = new Intl.Locale(locale)?.region || 'US'
    state.from = REGION_TO_CURRENCY[region] || 'USD'
  } catch {
    state.from = 'USD'
  }
}

/* ------------------------------------------
   CURRENCIES POPULATE
   ------------------------------------------ */
function populateCurrencies() {
  const fragment = document.createDocumentFragment()
  for (const [code, name] of Object.entries(CURRENCIES)) {
    const opt = document.createElement('option')
    opt.value = code
    opt.textContent = `${code} — ${name}`
    fragment.appendChild(opt)
  }
  const cloneFrom = fragment.cloneNode(true)
  const cloneTo = fragment.cloneNode(true)

  dom.fromSelect.innerHTML = ''
  dom.fromSelect.appendChild(cloneFrom)
  dom.toSelect.innerHTML = ''
  dom.toSelect.appendChild(cloneTo)

  dom.fromSelect.value = state.from
  dom.toSelect.value = state.to
}

/* ------------------------------------------
   API — LIVE RATES
   ------------------------------------------ */
async function loadRates(base = state.from) {
  dom.loading.classList.add('visible')

  if (API_KEY) {
    try {
      const url = `${API_BASE}/${API_KEY}/latest/${base}`
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      if (data.result === 'success') {
        state.rates = data.conversion_rates
        state.lastUpdated = new Date()
        state.isLive = true
        state.cachedBase = base
        setLiveStatus(true)
        dom.loading.classList.remove('visible')
        return
      }
      throw new Error(data['error-type'] || 'API error')
    } catch (err) {
      console.warn('API fetch failed, using fallback:', err.message)
    }
  }

  // Offline fallback
  loadFallbackRates(base)
  dom.loading.classList.remove('visible')
}

function loadFallbackRates(base) {
  if (base === FALLBACK_BASE) {
    state.rates = { ...FALLBACK_RATES }
  } else {
    // Cross-rate from USD-based fallback
    const usdRate = FALLBACK_RATES[base] || 1
    state.rates = {}
    for (const [code, rate] of Object.entries(FALLBACK_RATES)) {
      state.rates[code] = rate / usdRate
    }
  }
  state.lastUpdated = new Date()
  state.isLive = false
  state.cachedBase = base
  setLiveStatus(false)
}

function setLiveStatus(live) {
  dom.statusDot.className = 'status-dot ' + (live ? 'live' : 'offline')
  dom.statusText.textContent = live ? 'Live' : 'Offline'
}

/* ------------------------------------------
   CORE CONVERSION  (<40 lines)
   ------------------------------------------ */
function convert() {
  const num = parseAmount(state.amount)
  if (isNaN(num) || num < 0 || !state.rates) {
    dom.resultValue.textContent = '—'
    dom.rateText.textContent = '—'
    return
  }

  const fromRate = state.rates[state.from] || 1
  const toRate = state.rates[state.to] || 1
  const rate = toRate / fromRate
  const result = num * rate

  // Display result
  dom.resultValue.textContent = formatNum(result)
  dom.resultCurrency.textContent = state.to

  // Display rate
  updateRateDisplay(rate)

  // Timestamp
  if (state.lastUpdated) {
    const time = state.lastUpdated.toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit',
    })
    dom.updatedText.textContent = `Updated ${time}`
  }
}

function updateRateDisplay(rate) {
  if (state.rateFlipped) {
    dom.rateText.textContent = `1 ${state.to} = ${formatCompact(1 / rate)} ${state.from}`
  } else {
    dom.rateText.textContent = `1 ${state.from} = ${formatCompact(rate)} ${state.to}`
  }
}

/* ------------------------------------------
   EVENTS
   ------------------------------------------ */
function bindEvents() {
  // Amount input
  dom.amount.addEventListener('input', () => {
    state.amount = dom.amount.value
    convert()
  })

  // From currency
  dom.fromSelect.addEventListener('change', async () => {
    state.from = dom.fromSelect.value
    dom.amount.focus()
    if (state.cachedBase !== state.from) {
      await loadRates(state.from)
    }
    convert()
  })

  // To currency
  dom.toSelect.addEventListener('change', () => {
    state.to = dom.toSelect.value
    convert()
  })

  // Swap
  dom.swapBtn.addEventListener('click', async () => {
    const tmp = state.from
    state.from = state.to
    state.to = tmp
    dom.fromSelect.value = state.from
    dom.toSelect.value = state.to
    state.rateFlipped = false
    dom.amount.focus()
    if (state.cachedBase !== state.from) {
      await loadRates(state.from)
    }
    convert()
  })

  // Rate flip
  dom.rateDisplay.addEventListener('click', () => {
    state.rateFlipped = !state.rateFlipped
    const num = parseAmount(state.amount)
    if (!isNaN(num) && state.rates) {
      const rate = (state.rates[state.to] || 1) / (state.rates[state.from] || 1)
      updateRateDisplay(rate)
    }
  })

  // Copy
  dom.copyBtn.addEventListener('click', async () => {
    const text = dom.resultValue.textContent
    if (!text || text === '—') return
    try {
      const copyText = `${text} ${state.to}`
      await navigator.clipboard.writeText(copyText)
      dom.copyBtn.classList.add('confirmed')
      dom.copyText.textContent = 'Copied!'
      setTimeout(() => {
        dom.copyBtn.classList.remove('confirmed')
        dom.copyText.textContent = 'Copy Result'
      }, 2000)
    } catch {
      showToast('Failed to copy', 'error')
    }
  })

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && document.activeElement === dom.amount) {
      dom.amount.blur()
    }
    // Escape clears result focus
    if (e.key === 'Escape') {
      dom.amount.blur()
    }
  })
}

/* ------------------------------------------
   TOAST
   ------------------------------------------ */
let toastTimer = null

function showToast(msg, type = 'success') {
  dom.toast.textContent = msg
  dom.toast.className = 'toast ' + type + ' show'
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    dom.toast.classList.remove('show')
  }, 3000)
}

/* ------------------------------------------
   INIT
   ------------------------------------------ */
async function init() {
  detectUserCurrency()
  populateCurrencies()
  await loadRates(state.from)
  convert()
  bindEvents()
}

document.addEventListener('DOMContentLoaded', init)
