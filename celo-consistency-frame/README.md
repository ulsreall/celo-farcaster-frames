# Celo Consistency Frame

A Farcaster Frame that showcases your consistency in building on Celo through GitHub contributions.

## Features

- 📊 **GitHub Contribution Heatmap** — Visualize your contribution activity
- 📈 **Weekly Summary** — Track weekly progress with change percentages
- 🏆 **Leaderboard** — Compete with other Celo builders
- 🔥 **Streak Tracking** — Monitor daily contribution streaks (like Duolingo)
- 🎨 **Beautiful UI** — Dark theme with Celo green accents

## How It Works

1. Enter your GitHub username in the frame
2. View your contribution heatmap and weekly stats
3. Track your streak and compare with others on the leaderboard

## Setup

### Prerequisites

- Node.js v18+
- A GitHub personal access token ([create one here](https://github.com/settings/tokens))
- Vercel or similar for deployment

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Add your GitHub token to .env
# GITHUB_TOKEN=ghp_xxxxxxxxxxxx

# Run development server
npm run dev
```

### Environment Variables

| Variable | Description | Required |
|---|---|---|
| `GITHUB_TOKEN` | GitHub personal access token (read:user scope) | Yes |
| `NEXT_PUBLIC_HOST` | Deployed URL for frame images | Yes (production) |

## API Routes

| Route | Description |
|---|---|
| `GET /frames` | Main Farcaster frame endpoint |
| `GET /api/heatmap/:username` | Generate contribution heatmap image |
| `GET /api/weekly/:username` | Generate weekly summary image |
| `GET /api/leaderboard` | Generate leaderboard image |

## Deployment

Deploy to Vercel:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Make sure to set `GITHUB_TOKEN` and `NEXT_PUBLIC_HOST` in your Vercel environment variables.

## Tech Stack

- **Frog** — Farcaster frame framework
- **Next.js** — React framework
- **Canvas** — Server-side image generation
- **GitHub GraphQL API** — Contribution data
- **Tailwind CSS** — Styling

## License

MIT
