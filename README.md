# 🇸🇬 SG Financial Adviser

An AI-powered financial adviser chat app built specifically for Singapore investors — powered by the Claude API.

## Features

- **CPF Optimisation** — OA, SA, MA, RA strategies and top-up advice
- **Globally Diversified Portfolios** — UCITS ETFs (VWRA, IWDA, CSPX) to avoid US estate tax
- **Tax-Efficient Investing** — SRS, CPF top-ups, income tax relief strategies
- **Retirement Planning** — FRS, ERS targets and drawdown planning
- **Platform Guidance** — IBKR, FSMOne, Endowus, Syfe, StashAway comparisons
- **Rich Markdown** — Tables, bullet points, and bold terms rendered inline

## Tech Stack

- **React** (functional components + hooks)
- **Anthropic Claude API** (`claude-sonnet-4-20250514`)
- **CSS-in-JS** inline styles with luxury dark-gold aesthetic

## Getting Started

### Prerequisites
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com)

### Installation

```bash
git clone https://github.com/cherrythia/sg-financial-adviser.git
cd sg-financial-adviser
npm install
```

### Usage

The component calls the Anthropic API directly from the browser. You'll need to configure your API key via a proxy or environment variable depending on your setup.

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to start chatting.

## Component Structure

```
src/
└── FinancialAdviser.jsx   # Main chat component with system prompt
```

## Suggested Questions

- How should I allocate my CPF for retirement?
- What ETFs should a Singapore investor buy?
- How do I avoid US estate tax on my investments?
- Should I top up SRS or CPF SA first?
- Build me a globally diversified portfolio with $50k SGD

## Disclaimer

> This app is for **educational purposes only** and does not constitute licensed financial advice. Always consult a MAS-licensed financial adviser for personalised recommendations.

## License

MIT
