import { NextApiRequest, NextApiResponse } from 'next';
import { getLeaderboard } from '@/utils/githubUtils';
import { generateLeaderboard as generateLeaderboardImage } from '@/utils/imageUtils';
import { getLeaderboard as getLeaderboardFromDB } from '@/utils/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const usernames = getLeaderboardFromDB();

    if (usernames.length === 0) {
      // Return a placeholder image for empty leaderboard
      res.setHeader('Content-Type', 'application/json');
      return res.status(200).json({ message: 'No users on the leaderboard yet' });
    }

    const leaderboardData = await getLeaderboard(usernames);
    const imageBuffer = await generateLeaderboardImage(leaderboardData);

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(imageBuffer);
  } catch (error: any) {
    console.error('Error generating leaderboard:', error?.message || error);
    res.status(500).json({ error: 'Failed to generate leaderboard' });
  }
}
