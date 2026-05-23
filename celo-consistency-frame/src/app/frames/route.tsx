import { Frog } from 'frog';
import { fetchGitHubUserData, fetchContributionData, calculateStreakInfo } from '@/utils/githubUtils';

const app = new Frog({
  basePath: '/frames',
  initialState: {
    page: 'intro' as string,
    username: '' as string,
  },
});

// Intro frame — enter GitHub username
app.frame('/', (c) => {
  const { deriveState } = c;

  return c.res({
    image: (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#09090B',
          color: 'white',
          width: '100%',
          height: '100%',
          padding: '40px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <span style={{ fontSize: '48px' }}>🔨</span>
          <h1
            style={{
              fontSize: '36px',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #35D07F, #10B981)',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            Celo Builder Consistency
          </h1>
          <p style={{ fontSize: '18px', color: '#A1A1AA', textAlign: 'center' }}>
            Track your GitHub contribution streak and compete with Celo builders!
          </p>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#35D07F',
              padding: '12px 24px',
              borderRadius: '8px',
              marginTop: '16px',
            }}
          >
            <span style={{ fontSize: '20px', fontWeight: 'bold', color: 'white' }}>
              Enter your GitHub username below
            </span>
          </div>
        </div>
      </div>
    ),
    intents: [
      <TextInput placeholder="GitHub username" />,
      <Button action="/profile">View Profile</Button>,
    ],
  });
});

// Profile frame — show user stats
app.frame('/profile', async (c) => {
  const { deriveState, inputText } = c;
  const state = deriveState((prev) => {
    if (inputText) {
      prev.page = 'profile';
      prev.username = inputText.trim();
    }
  });

  if (!state.username) {
    return c.res({
      image: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#09090B', color: 'white', width: '100%', height: '100%' }}>
          <p style={{ fontSize: '24px' }}>Please enter a GitHub username</p>
        </div>
      ),
      intents: [
        <Button action="/">Try Again</Button>,
      ],
    });
  }

  try {
    const userData = await fetchGitHubUserData(state.username);
    const contributionData = await fetchContributionData(state.username);
    const streakInfo = calculateStreakInfo(contributionData);

    const thisWeek = contributionData.weeks[contributionData.weeks.length - 1];
    const thisWeekCount = thisWeek?.days.reduce((sum, d) => sum + d.count, 0) || 0;

    const lastWeek = contributionData.weeks[contributionData.weeks.length - 2];
    const lastWeekCount = lastWeek?.days.reduce((sum, d) => sum + d.count, 0) || 0;

    return c.res({
      image: (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#09090B',
            color: 'white',
            width: '100%',
            height: '100%',
            padding: '40px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: '#35D07F',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '28px',
                fontWeight: 'bold',
              }}
            >
              {userData.name?.[0] || state.username[0]}
            </div>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', margin: 0 }}>{userData.name}</h1>
              <p style={{ fontSize: '16px', color: '#A1A1AA', margin: 0 }}>@{state.username}</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
            <StatCard label="Total" value={contributionData.totalContributions.toString()} />
            <StatCard label="This Week" value={thisWeekCount.toString()} />
            <StatCard label="Streak" value={`${streakInfo.currentStreak} days`} />
            <StatCard label="Best" value={`${streakInfo.longestStreak} days`} />
          </div>

          <p style={{ fontSize: '14px', color: '#35D07F' }}>🔨 Built on Celo</p>
        </div>
      ),
      intents: [
        <Button action="/heatmap">Heatmap</Button>,
        <Button action="/weekly">Weekly</Button>,
        <Button action="/leaderboard">Leaderboard</Button>,
      ],
    });
  } catch (error) {
    return c.res({
      image: (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#09090B', color: 'white', width: '100%', height: '100%', gap: '16px' }}>
          <span style={{ fontSize: '48px' }}>❌</span>
          <p style={{ fontSize: '24px' }}>User not found: {state.username}</p>
          <p style={{ fontSize: '16px', color: '#A1A1AA' }}>Please check the username and try again</p>
        </div>
      ),
      intents: [
        <Button action="/">Try Again</Button>,
      ],
    });
  }
});

// Heatmap frame
app.frame('/heatmap', async (c) => {
  const { deriveState } = c;
  const state = deriveState();

  if (!state.username) {
    return c.res({
      image: <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#09090B', color: 'white', width: '100%', height: '100%' }}><p>No username</p></div>,
      intents: [<Button action="/">Start Over</Button>],
    });
  }

  const host = process.env.NEXT_PUBLIC_HOST || 'http://localhost:3000';

  return c.res({
    image: `${host}/api/heatmap/${state.username}`,
    intents: [
      <Button action="/profile">Back</Button>,
      <Button action="/weekly">Weekly</Button>,
      <Button action="/leaderboard">Leaderboard</Button>,
    ],
  });
});

// Weekly summary frame
app.frame('/weekly', async (c) => {
  const { deriveState } = c;
  const state = deriveState();

  if (!state.username) {
    return c.res({
      image: <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#09090B', color: 'white', width: '100%', height: '100%' }}><p>No username</p></div>,
      intents: [<Button action="/">Start Over</Button>],
    });
  }

  const host = process.env.NEXT_PUBLIC_HOST || 'http://localhost:3000';

  return c.res({
    image: `${host}/api/weekly/${state.username}`,
    intents: [
      <Button action="/profile">Back</Button>,
      <Button action="/heatmap">Heatmap</Button>,
      <Button action="/leaderboard">Leaderboard</Button>,
    ],
  });
});

// Leaderboard frame
app.frame('/leaderboard', async (c) => {
  const host = process.env.NEXT_PUBLIC_HOST || 'http://localhost:3000';

  return c.res({
    image: `${host}/api/leaderboard`,
    intents: [
      <Button action="/">Start Over</Button>,
      <Button action="/heatmap">Heatmap</Button>,
      <Button action="/weekly">Weekly</Button>,
    ],
  });
});

// Helper component
function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#1A1A1E',
        padding: '16px',
        borderRadius: '12px',
        border: '1px solid #27272A',
        flex: 1,
      }}
    >
      <span style={{ fontSize: '14px', color: '#A1A1AA' }}>{label}</span>
      <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#35D07F' }}>{value}</span>
    </div>
  );
}

export const GET = app.fetch;
export const POST = app.fetch;
