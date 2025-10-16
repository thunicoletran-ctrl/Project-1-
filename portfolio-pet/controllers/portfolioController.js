const { query, transaction } = require('../config/database');

// Get user's portfolio
const getPortfolio = async (req, res) => {
  try {
    const userId = req.session.user.id;

    const result = await query(
      'SELECT * FROM portfolios WHERE user_id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Portfolio not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Get portfolio error:', err);
    res.status(500).json({ success: false, message: 'Error fetching portfolio' });
  }
};

// Update portfolio (mock data for now - in production, this would sync with real brokerage API)
const updatePortfolio = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const { totalValue, dailyChange } = req.body;

    if (typeof totalValue !== 'number' || totalValue < 0) {
      return res.status(400).json({ success: false, message: 'Invalid total value' });
    }

    await transaction(async (client) => {
      // Get current portfolio
      const currentResult = await client.query(
        'SELECT * FROM portfolios WHERE user_id = $1',
        [userId]
      );

      const current = currentResult.rows[0];
      const previousValue = parseFloat(current.total_value) || 0;

      // Calculate changes
      const actualDailyChange = dailyChange !== undefined ? dailyChange : (totalValue - previousValue);
      const dailyChangePercent = previousValue > 0 ? ((actualDailyChange / previousValue) * 100) : 0;
      const totalGainLoss = totalValue - 10000; // Assuming initial investment of 10000
      const totalGainLossPercent = (totalGainLoss / 10000) * 100;

      // Update portfolio
      await client.query(
        `UPDATE portfolios 
         SET total_value = $1, daily_change = $2, daily_change_percent = $3,
             total_gain_loss = $4, total_gain_loss_percent = $5, last_updated = CURRENT_TIMESTAMP
         WHERE user_id = $6`,
        [totalValue, actualDailyChange, dailyChangePercent, totalGainLoss, totalGainLossPercent, userId]
      );

      // Record in history
      await client.query(
        'INSERT INTO portfolio_history (portfolio_id, total_value, daily_change) VALUES ($1, $2, $3)',
        [current.id, totalValue, actualDailyChange]
      );

      // Log activity
      const activityDesc = actualDailyChange >= 0 
        ? `Portfolio gained $${Math.abs(actualDailyChange).toFixed(2)}`
        : `Portfolio lost $${Math.abs(actualDailyChange).toFixed(2)}`;

      await client.query(
        'INSERT INTO activities (user_id, activity_type, description, points_earned) VALUES ($1, $2, $3, $4)',
        [userId, 'portfolio_update', activityDesc, 5]
      );
    });

    res.json({ success: true, message: 'Portfolio updated successfully' });
  } catch (err) {
    console.error('Update portfolio error:', err);
    res.status(500).json({ success: false, message: 'Error updating portfolio' });
  }
};

// Get portfolio history
const getPortfolioHistory = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const limit = parseInt(req.query.limit) || 30;

    const result = await query(
      `SELECT ph.* 
       FROM portfolio_history ph
       JOIN portfolios p ON ph.portfolio_id = p.id
       WHERE p.user_id = $1
       ORDER BY ph.recorded_at DESC
       LIMIT $2`,
      [userId, limit]
    );

    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Get portfolio history error:', err);
    res.status(500).json({ success: false, message: 'Error fetching portfolio history' });
  }
};

// Simulate portfolio data (for demo purposes)
const simulatePortfolio = async (req, res) => {
  try {
    const userId = req.session.user.id;

    // Get current portfolio
    const currentResult = await query(
      'SELECT total_value FROM portfolios WHERE user_id = $1',
      [userId]
    );

    const currentValue = parseFloat(currentResult.rows[0].total_value) || 10000;

    // Generate random change between -5% and +5%
    const changePercent = (Math.random() * 10) - 5;
    const changeAmount = currentValue * (changePercent / 100);
    const newValue = currentValue + changeAmount;

    // Update portfolio
    await transaction(async (client) => {
      await client.query(
        `UPDATE portfolios 
         SET total_value = $1, daily_change = $2, daily_change_percent = $3, last_updated = CURRENT_TIMESTAMP
         WHERE user_id = $4`,
        [newValue, changeAmount, changePercent, userId]
      );

      // Record in history
      const portfolioResult = await client.query(
        'SELECT id FROM portfolios WHERE user_id = $1',
        [userId]
      );

      await client.query(
        'INSERT INTO portfolio_history (portfolio_id, total_value, daily_change) VALUES ($1, $2, $3)',
        [portfolioResult.rows[0].id, newValue, changeAmount]
      );
    });

    res.json({
      success: true,
      data: {
        totalValue: newValue,
        dailyChange: changeAmount,
        dailyChangePercent: changePercent
      }
    });
  } catch (err) {
    console.error('Simulate portfolio error:', err);
    res.status(500).json({ success: false, message: 'Error simulating portfolio' });
  }
};

module.exports = {
  getPortfolio,
  updatePortfolio,
  getPortfolioHistory,
  simulatePortfolio
};
