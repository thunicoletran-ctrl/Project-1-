const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { requireAuth } = require('../middleware/auth');

// Home page (landing)
router.get('/', (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }
  res.render('index', { title: 'Portfolio Pet - Gamify Your Investments' });
});

// Dashboard (requires authentication)
router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const userId = req.session.user.id;

    // Get user's pet
    const petResult = await query(
      'SELECT * FROM pets WHERE user_id = $1',
      [userId]
    );

    // Get portfolio
    const portfolioResult = await query(
      'SELECT * FROM portfolios WHERE user_id = $1',
      [userId]
    );

    // Get recent activities
    const activitiesResult = await query(
      'SELECT * FROM activities WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10',
      [userId]
    );

    // Get achievement count
    const achievementCount = await query(
      'SELECT COUNT(*) as total FROM user_achievements WHERE user_id = $1',
      [userId]
    );

    const hasPet = petResult.rows.length > 0;

    res.render('dashboard', {
      title: 'Dashboard',
      pet: hasPet ? petResult.rows[0] : null,
      portfolio: portfolioResult.rows[0],
      activities: activitiesResult.rows,
      achievementCount: achievementCount.rows[0].total
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).render('error', {
      title: 'Error',
      message: 'Error loading dashboard',
      error: err
    });
  }
});

// Pet page
router.get('/pet', requireAuth, async (req, res) => {
  try {
    const userId = req.session.user.id;

    const petResult = await query(
      'SELECT * FROM pets WHERE user_id = $1',
      [userId]
    );

    const hasPet = petResult.rows.length > 0;

    res.render('pet', {
      title: 'My Pet',
      pet: hasPet ? petResult.rows[0] : null
    });
  } catch (err) {
    console.error('Pet page error:', err);
    res.status(500).render('error', {
      title: 'Error',
      message: 'Error loading pet page',
      error: err
    });
  }
});

// Portfolio page
router.get('/portfolio', requireAuth, async (req, res) => {
  try {
    const userId = req.session.user.id;

    const portfolioResult = await query(
      'SELECT * FROM portfolios WHERE user_id = $1',
      [userId]
    );

    const historyResult = await query(
      `SELECT ph.* 
       FROM portfolio_history ph
       JOIN portfolios p ON ph.portfolio_id = p.id
       WHERE p.user_id = $1
       ORDER BY ph.recorded_at DESC
       LIMIT 30`,
      [userId]
    );

    res.render('portfolio', {
      title: 'Portfolio',
      portfolio: portfolioResult.rows[0],
      history: historyResult.rows
    });
  } catch (err) {
    console.error('Portfolio page error:', err);
    res.status(500).render('error', {
      title: 'Error',
      message: 'Error loading portfolio page',
      error: err
    });
  }
});

// Achievements page
router.get('/achievements', requireAuth, async (req, res) => {
  try {
    const userId = req.session.user.id;

    const achievementsResult = await query(
      `SELECT 
        a.*,
        ua.unlocked_at,
        CASE WHEN ua.id IS NOT NULL THEN true ELSE false END as unlocked
       FROM achievements a
       LEFT JOIN user_achievements ua ON a.id = ua.achievement_id AND ua.user_id = $1
       ORDER BY unlocked DESC, a.id`,
      [userId]
    );

    res.render('achievements', {
      title: 'Achievements',
      achievements: achievementsResult.rows
    });
  } catch (err) {
    console.error('Achievements page error:', err);
    res.status(500).render('error', {
      title: 'Error',
      message: 'Error loading achievements page',
      error: err
    });
  }
});

module.exports = router;
