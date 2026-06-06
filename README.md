# Currency Converter 💱

Real-time currency converter for travelers and remote workers worldwide. Dark neon purple/cyan theme, mobile-first design.

## Features

- **70+ currencies** — major and emerging market currencies
- **Live exchange rates** via [ExchangeRate-API](https://www.exchangerate-api.com)
- **Offline fallback** — built-in static rates when offline
- **Auto-detect** your local currency from browser locale
- **Flip conversion direction** — tap the rate to invert
- **Swap currencies** — one-tap swap button
- **Comma-formatted input** — clean number display
- **Copy result** — one-click copy to clipboard
- **Live status badge** — shows online/offline state
- **Keyboard accessible** — full keyboard navigation
- **Reduced motion support** — respects `prefers-reduced-motion`

## Tech Stack

- [Vite](https://vitejs.dev/) — dev server & build
- Vanilla JS — core logic < 50 lines
- CSS custom properties — neon gradient design system

## Getting Started

```bash
# Install dependencies
npm install

# Set your API key (optional — works with fallback rates)
cp .env.example .env
# Edit .env with your key from https://www.exchangerate-api.com

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## API Key

1. Get a free API key at [exchangerate-api.com](https://www.exchangerate-api.com)
2. Create `.env` with `VITE_EXCHANGE_RATE_API_KEY=your_key_here`
3. The app works without a key using built-in fallback rates

## Project Structure

```
├── index.html          # Entry HTML
├── style.css           # All styles
├── app.js              # Application logic
├── package.json        # Dependencies
├── meta.json           # Project metadata
└── README.md           # This file
```

## License

MIT

---

Built by [nerct.dev](https://nerct.dev)
