const { query } = require('../config/database');

// Get all achievements with user's unlock status
const getAchievements = async (req, res) => {
  try {
    const userId = req.session.user.id;

    const result = await query(
      `SELECT 
        a.*,
        ua.unlocked_at,
        CASE WHEN ua.id IS NOT NULL THEN true ELSE false END as unlocked
       FROM achievements a
       LEFT JOIN user_achievements ua ON a.id = ua.achievement_id AND ua.user_id = $1
       ORDER BY a.id`,
      [userId]
    );

    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Get achievements error:', err);
    res.status(500).json({ success: false, message: 'Error fetching achievements' });
  }
};

// Get user's unlocked achievements
const getUserAchievements = async (req, res) => {
  try {
    const userId = req.session.user.id;

    const result = await query(
      `SELECT a.*, ua.unlocked_at
       FROM user_achievements ua
       JOIN achievements a ON ua.achievement_id = a.id
       WHERE ua.user_id = $1
       ORDER BY ua.unlocked_at DESC`,
      [userId]
    );

    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Get user achievements error:', err);
    res.status(500).json({ success: false, message: 'Error fetching user achievements' });
  }
};

// Check and unlock achievements for a user
const checkAchievements = async (userId) => {
  try {
    // Get user stats
    const stats = await query(
      `SELECT 
        (SELECT COUNT(*) FROM pets WHERE user_id = $1) as pet_count,
        (SELECT level FROM pets WHERE user_id = $1) as pet_level,
        (SELECT evolution_stage FROM pets WHERE user_id = $1) as evolution_stage,
        (SELECT COUNT(*) FROM pet_interactions WHERE pet_id = (SELECT id FROM pets WHERE user_id = $1) AND interaction_type = 'feed') as feed_count,
        (SELECT COUNT(*) FROM activities WHERE user_id = $1) as activity_count,
        (SELECT total_gain_loss_percent FROM portfolios WHERE user_id = $1) as total_gain_percent,
        (SELECT COUNT(DISTINCT DATE(created_at)) FROM activities WHERE user_id = $1 AND created_at > CURRENT_DATE - INTERVAL '30 days') as days_active`,
      [userId]
    );

    const userStats = stats.rows[0];

    // Get all achievements
    const achievements = await query('SELECT * FROM achievements');

    // Check each achievement
    for (const achievement of achievements.rows) {
      let shouldUnlock = false;

      switch (achievement.requirement_type) {
        case 'pet_created':
          shouldUnlock = userStats.pet_count >= achievement.requirement_value;
          break;
        case 'pet_level':
          shouldUnlock = userStats.pet_level >= achievement.requirement_value;
          break;
        case 'evolution_stage':
          shouldUnlock = userStats.evolution_stage >= achievement.requirement_value;
          break;
        case 'feed_count':
          shouldUnlock = userStats.feed_count >= achievement.requirement_value;
          break;
        case 'activity_count':
          shouldUnlock = userStats.activity_count >= achievement.requirement_value;
          break;
        case 'total_gain_percent':
          shouldUnlock = userStats.total_gain_percent >= achievement.requirement_value;
          break;
        case 'days_active':
          shouldUnlock = userStats.days_active >= achievement.requirement_value;
          break;
      }

      if (shouldUnlock) {
        // Try to unlock (will be ignored if already unlocked due to UNIQUE constraint)
        await query(
          'INSERT INTO user_achievements (user_id, achievement_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [userId, achievement.id]
        );
      }
    }

    return true;
  } catch (err) {
    console.error('Check achievements error:', err);
    return false;
  }
};

module.exports = {
  getAchievements,
  getUserAchievements,
  checkAchievements
};
