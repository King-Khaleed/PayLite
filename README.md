# PayLite 💛

> Fast. Cheap. Yours.

A premium Nigerian fintech mobile app for instant airtime and data top-up,
built with React Native, Expo, and Supabase.

---

## Screenshots

> Add screenshots here after taking them from your phone

---

## Features

- ⚡ Instant airtime top-up — MTN, Airtel, Glo, 9mobile
- 📶 Data bundle purchase with live plans from VTpass
- 💳 Wallet funding via Paystack
- 🔒 Bank-grade security with Row Level Security (RLS)
- 📋 Full transaction history with detail view
- 🌙 Premium Gold + Black dark UI

---

## Tech Stack

| Layer            | Technology                 |
| ---------------- | -------------------------- |
| Framework        | React Native + Expo SDK 54 |
| Navigation       | Expo Router (file-based)   |
| Auth + Database  | Supabase                   |
| VTU API          | VTpass                     |
| Payments         | Paystack                   |
| State Management | Zustand                    |
| Animations       | React Native Reanimated    |
| Secure Storage   | Expo SecureStore           |

---

## Architecture Highlights

- **Atomic wallet operations** — wallet deduction and transaction logging
  happen in a single PostgreSQL transaction. No double charges, ever.
- **Edge Functions** — all VTpass and Paystack calls happen server-side.
  API keys never touch the client.
- **RLS enforced** — users can only read and write their own data,
  enforced at the database level.
- **Chunked SecureStore** — JWT tokens stored encrypted on device,
  with automatic chunking for large session objects.

---

## Project Structure

```
paylite/
├── app/
│   ├── _layout.tsx          # Root layout + auth guard
│   ├── splash.tsx           # Animated splash screen
│   ├── onboarding.tsx       # 3-slide onboarding
│   ├── (auth)/              # Login + Register
│   ├── (tabs)/              # Dashboard, History, Account
│   ├── airtime.tsx          # Buy airtime modal
│   ├── data.tsx             # Buy data modal
│   └── fund-wallet.tsx      # Fund wallet modal
├── supabase/
│   └── functions/           # Edge Functions (server-side)
│       ├── buy-airtime/
│       ├── buy-data/
│       └── verify-payment/
├── store/                   # Zustand global state
├── lib/                     # Supabase client + utilities
└── constants/               # Network detection + config
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- Expo Go app on Android
- Supabase account
- VTpass account
- Paystack account

### Installation

```bash
git clone https://github.com/yourusername/paylite.git
cd paylite
npm install
```

### Environment Variables

Create a `.env.local` file in the root:

```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY=your_paystack_public_key
```

### Run

```bash
npx expo start
```

Scan the QR code with Expo Go on your Android device.

---

## Database Schema

- `profiles` — user info (name, phone)
- `wallets` — one per user, balance with CHECK constraint >= 0
- `transactions` — every financial event with full audit trail

All tables have Row Level Security enabled.

---

## Security

- JWT tokens stored in Expo SecureStore (encrypted)
- Wallet balance only updated via server-side Edge Functions
- Every transaction logged before VTpass call (prevents double spend)
- Failed VTpass calls automatically reverse wallet deduction
- Duplicate payment references rejected at database level

---

## Roadmap

- [ ] Electricity bill payment
- [ ] Cable TV subscription (DSTV, GOtv)
- [ ] Saved beneficiaries
- [ ] Transaction receipt sharing
- [ ] Referral system
- [ ] iOS support

---

## Author

**Khalid Murtala** — The Web Wizard

- GitHub: [@theweb3wizard](https://github.com/theweb3wizard)
- Twitter/X: [@khalidx](https://twitter.com/@khalidx.dev)

---

## License

MIT License — feel free to use this as a reference for your own projects.

---

> Built with Claude AI assistance + a lot of determination. 🚀
