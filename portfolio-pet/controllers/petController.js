const { query, transaction } = require('../config/database');

// Pet evolution stages and requirements
const EVOLUTION_STAGES = {
  1: { name: 'Egg', emoji: '🥚', minLevel: 1 },
  2: { name: 'Baby', emoji: '🐣', minLevel: 5 },
  3: { name: 'Teen', emoji: '🐥', minLevel: 10 },
  4: { name: 'Adult', emoji: '🐦', minLevel: 20 },
  5: { name: 'Master', emoji: '🦅', minLevel: 30 }
};

// Calculate pet stats based on portfolio performance
const calculatePetStats = (portfolio, pet) => {
  let healthChange = 0;
  let happinessChange = 0;
  let experienceGain = 0;

  // Portfolio performance affects happiness
  if (portfolio.daily_change_percent > 0) {
    happinessChange = Math.min(Math.floor(portfolio.daily_change_percent * 2), 10);
    experienceGain = Math.floor(portfolio.daily_change_percent * 5);
  } else if (portfolio.daily_change_percent < 0) {
    happinessChange = Math.max(Math.floor(portfolio.daily_change_percent * 2), -10);
  }

  // Time-based degradation
  const now = new Date();
  const lastFed = pet.last_fed ? new Date(pet.last_fed) : new Date();
  const lastPlayed = pet.last_played ? new Date(pet.last_played) : new Date();
  
  const hoursSinceFed = (now - lastFed) / (1000 * 60 * 60);
  const hoursSincePlayed = (now - lastPlayed) / (1000 * 60 * 60);

  // Hunger increases over time
  const hungerIncrease = Math.min(Math.floor(hoursSinceFed / 2), 50);
  
  // Happiness decreases if not played with
  if (hoursSincePlayed > 24) {
    happinessChange -= Math.min(Math.floor(hoursSincePlayed / 24) * 5, 20);
  }

  // Health affected by hunger
  if (pet.hunger + hungerIncrease > 80) {
    healthChange -= 5;
  }

  return {
    healthChange,
    happinessChange,
    hungerIncrease,
    experienceGain
  };
};

// Get user's pet
const getPet = async (req, res) => {
  try {
    const userId = req.session.user.id;

    const result = await query(
      `SELECT p.*, po.daily_change_percent, po.total_gain_loss_percent
       FROM pets p
       LEFT JOIN portfolios po ON p.user_id = po.user_id
       WHERE p.user_id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Pet not found' });
    }

    const pet = result.rows[0];
    const evolutionStage = EVOLUTION_STAGES[pet.evolution_stage];

    res.json({
      success: true,
      data: {
        ...pet,
        evolutionStage: evolutionStage
      }
    });
  } catch (err) {
    console.error('Get pet error:', err);
    res.status(500).json({ success: false, message: 'Error fetching pet data' });
  }
};

// Create a new pet
const createPet = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const { name } = req.body;

    if (!name || name.trim().length < 1 || name.length > 100) {
      return res.status(400).json({ success: false, message: 'Pet name must be between 1 and 100 characters' });
    }

    // Check if user already has a pet
    const existing = await query('SELECT id FROM pets WHERE user_id = $1', [userId]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'You already have a pet' });
    }

    const result = await query(
      `INSERT INTO pets (user_id, name, last_fed, last_played)
       VALUES ($1, $2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING *`,
      [userId, name.trim()]
    );

    // Log activity and award achievement
    await query(
      'INSERT INTO activities (user_id, activity_type, description, points_earned) VALUES ($1, $2, $3, $4)',
      [userId, 'pet_created', `Created pet: ${name}`, 10]
    );

    // Check for "First Steps" achievement
    const achievement = await query(
      "SELECT id FROM achievements WHERE requirement_type = 'pet_created' AND requirement_value = 1"
    );
    
    if (achievement.rows.length > 0) {
      await query(
        'INSERT INTO user_achievements (user_id, achievement_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [userId, achievement.rows[0].id]
      );
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Create pet error:', err);
    res.status(500).json({ success: false, message: 'Error creating pet' });
  }
};

// Feed the pet
const feedPet = async (req, res) => {
  try {
    const userId = req.session.user.id;

    await transaction(async (client) => {
      // Get current pet
      const petResult = await client.query(
        'SELECT * FROM pets WHERE user_id = $1',
        [userId]
      );

      if (petResult.rows.length === 0) {
        throw new Error('Pet not found');
      }

      const pet = petResult.rows[0];

      // Update pet stats
      const newHunger = Math.max(pet.hunger - 30, 0);
      const newHealth = Math.min(pet.health + 10, 100);
      const newHappiness = Math.min(pet.happiness + 5, 100);
      const expGain = 5;

      await client.query(
        `UPDATE pets 
         SET hunger = $1, health = $2, happiness = $3, experience = experience + $4, last_fed = CURRENT_TIMESTAMP
         WHERE id = $5`,
        [newHunger, newHealth, newHappiness, expGain, pet.id]
      );

      // Log interaction
      await client.query(
        'INSERT INTO pet_interactions (pet_id, interaction_type, effect_health, effect_happiness, effect_hunger) VALUES ($1, $2, $3, $4, $5)',
        [pet.id, 'feed', 10, 5, -30]
      );

      // Log activity
      await client.query(
        'INSERT INTO activities (user_id, activity_type, description, points_earned) VALUES ($1, $2, $3, $4)',
        [userId, 'feed_pet', 'Fed pet', 2]
      );
    });

    res.json({ success: true, message: 'Pet fed successfully!' });
  } catch (err) {
    console.error('Feed pet error:', err);
    res.status(500).json({ success: false, message: err.message || 'Error feeding pet' });
  }
};

// Play with pet
const playWithPet = async (req, res) => {
  try {
    const userId = req.session.user.id;

    await transaction(async (client) => {
      const petResult = await client.query(
        'SELECT * FROM pets WHERE user_id = $1',
        [userId]
      );

      if (petResult.rows.length === 0) {
        throw new Error('Pet not found');
      }

      const pet = petResult.rows[0];

      // Update pet stats
      const newHappiness = Math.min(pet.happiness + 15, 100);
      const newHunger = Math.min(pet.hunger + 5, 100);
      const expGain = 10;

      await client.query(
        `UPDATE pets 
         SET happiness = $1, hunger = $2, experience = experience + $3, last_played = CURRENT_TIMESTAMP
         WHERE id = $4`,
        [newHappiness, newHunger, expGain, pet.id]
      );

      // Log interaction
      await client.query(
        'INSERT INTO pet_interactions (pet_id, interaction_type, effect_health, effect_happiness, effect_hunger) VALUES ($1, $2, $3, $4, $5)',
        [pet.id, 'play', 0, 15, 5]
      );

      // Log activity
      await client.query(
        'INSERT INTO activities (user_id, activity_type, description, points_earned) VALUES ($1, $2, $3, $4)',
        [userId, 'play_pet', 'Played with pet', 3]
      );
    });

    res.json({ success: true, message: 'Had fun playing with your pet!' });
  } catch (err) {
    console.error('Play with pet error:', err);
    res.status(500).json({ success: false, message: err.message || 'Error playing with pet' });
  }
};

// Update pet based on portfolio changes
const updatePetFromPortfolio = async (req, res) => {
  try {
    const userId = req.session.user.id;

    await transaction(async (client) => {
      // Get pet and portfolio
      const petResult = await client.query(
        'SELECT * FROM pets WHERE user_id = $1',
        [userId]
      );

      const portfolioResult = await client.query(
        'SELECT * FROM portfolios WHERE user_id = $1',
        [userId]
      );

      if (petResult.rows.length === 0 || portfolioResult.rows.length === 0) {
        throw new Error('Pet or portfolio not found');
      }

      const pet = petResult.rows[0];
      const portfolio = portfolioResult.rows[0];

      // Calculate stat changes
      const changes = calculatePetStats(portfolio, pet);

      // Apply changes
      const newHealth = Math.max(0, Math.min(100, pet.health + changes.healthChange));
      const newHappiness = Math.max(0, Math.min(100, pet.happiness + changes.happinessChange));
      const newHunger = Math.max(0, Math.min(100, pet.hunger + changes.hungerIncrease));
      const newExperience = pet.experience + changes.experienceGain;

      // Check for level up
      const expForNextLevel = pet.level * 100;
      let newLevel = pet.level;
      let leveledUp = false;

      if (newExperience >= expForNextLevel) {
        newLevel = pet.level + 1;
        leveledUp = true;
      }

      // Check for evolution
      let newEvolutionStage = pet.evolution_stage;
      for (const [stage, data] of Object.entries(EVOLUTION_STAGES)) {
        if (newLevel >= data.minLevel && parseInt(stage) > pet.evolution_stage) {
          newEvolutionStage = parseInt(stage);
        }
      }

      // Update pet
      await client.query(
        `UPDATE pets 
         SET health = $1, happiness = $2, hunger = $3, experience = $4, level = $5, evolution_stage = $6
         WHERE id = $7`,
        [newHealth, newHappiness, newHunger, newExperience, newLevel, newEvolutionStage, pet.id]
      );

      // Log if leveled up
      if (leveledUp) {
        await client.query(
          'INSERT INTO activities (user_id, activity_type, description, points_earned) VALUES ($1, $2, $3, $4)',
          [userId, 'level_up', `Pet reached level ${newLevel}!`, newLevel * 10]
        );
      }
    });

    res.json({ success: true, message: 'Pet updated based on portfolio performance' });
  } catch (err) {
    console.error('Update pet error:', err);
    res.status(500).json({ success: false, message: err.message || 'Error updating pet' });
  }
};

module.exports = {
  getPet,
  createPet,
  feedPet,
  playWithPet,
  updatePetFromPortfolio,
  EVOLUTION_STAGES
};
