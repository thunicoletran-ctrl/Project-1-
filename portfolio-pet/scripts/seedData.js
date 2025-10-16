require('dotenv').config();
const { pool } = require('../config/database');

const seedAchievements = async () => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Insert achievements
    const achievements = [
      { name: 'First Steps', description: 'Create your first pet', icon: '🐣', type: 'pet_created', value: 1, points: 10 },
      { name: 'Portfolio Linked', description: 'Connect your investment portfolio', icon: '🔗', type: 'portfolio_linked', value: 1, points: 20 },
      { name: 'First Gain', description: 'Achieve your first positive day', icon: '📈', type: 'positive_day', value: 1, points: 15 },
      { name: 'Week Warrior', description: 'Check in for 7 consecutive days', icon: '🔥', type: 'login_streak', value: 7, points: 50 },
      { name: 'Pet Lover', description: 'Feed your pet 10 times', icon: '❤️', type: 'feed_count', value: 10, points: 30 },
      { name: 'Level 5', description: 'Reach level 5 with your pet', icon: '⭐', type: 'pet_level', value: 5, points: 100 },
      { name: 'Level 10', description: 'Reach level 10 with your pet', icon: '🌟', type: 'pet_level', value: 10, points: 200 },
      { name: 'Evolution Master', description: 'Evolve your pet to stage 3', icon: '🦋', type: 'evolution_stage', value: 3, points: 150 },
      { name: 'Profit Maker', description: 'Achieve 10% total portfolio gain', icon: '💰', type: 'total_gain_percent', value: 10, points: 100 },
      { name: 'Diamond Hands', description: 'Maintain portfolio for 30 days', icon: '💎', type: 'days_active', value: 30, points: 250 },
      { name: 'Happy Pet', description: 'Keep pet happiness above 80 for 7 days', icon: '😊', type: 'happiness_streak', value: 7, points: 75 },
      { name: 'Healthy Pet', description: 'Keep pet health at 100 for 5 days', icon: '💪', type: 'health_perfect', value: 5, points: 60 },
      { name: 'Active Trader', description: 'Log 50 activities', icon: '📊', type: 'activity_count', value: 50, points: 80 },
      { name: 'Bull Market', description: 'Achieve 5 consecutive positive days', icon: '🐂', type: 'positive_streak', value: 5, points: 120 },
      { name: 'Recovery', description: 'Recover from a 5% loss', icon: '🔄', type: 'recovery', value: 1, points: 90 }
    ];

    for (const achievement of achievements) {
      await client.query(`
        INSERT INTO achievements (name, description, icon, requirement_type, requirement_value, reward_points)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (name) DO NOTHING
      `, [achievement.name, achievement.description, achievement.icon, achievement.type, achievement.value, achievement.points]);
    }

    await client.query('COMMIT');
    console.log('✅ Achievements seeded successfully!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Error seeding data:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
};

seedAchievements()
  .then(() => {
    console.log('✅ Data seeding completed');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Data seeding failed:', err);
    process.exit(1);
  });
