import { NextApiRequest, NextApiResponse } from 'next';
import { fetchContributionData, fetchGitHubUserData, calculateStreakInfo } from '@/utils/githubUtils';
import { generateWeeklySummary } from '@/utils/imageUtils';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { username } = req.query;

    if (!username || typeof username !== 'string') {
      return res.status(400).json({ error: 'GitHub username is required' });
    }

    const userData = await fetchGitHubUserData(username);
    const contributionData = await fetchContributionData(username);
    const streakInfo = calculateStreakInfo(contributionData);

    const imageBuffer = await generateWeeklySummary(contributionData, userData, streakInfo);

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(imageBuffer);
  } catch (error: any) {
    console.error('Error generating weekly summary:', error?.message || error);
    res.status(500).json({ error: 'Failed to generate weekly summary' });
  }
}
