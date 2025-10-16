const bcrypt = require('bcrypt');
const { query } = require('../config/database');
const { validationResult } = require('express-validator');

// Register new user
const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render('auth/register', {
      title: 'Register',
      errors: errors.array(),
      formData: req.body
    });
  }

  const { username, email, password } = req.body;

  try {
    // Check if user already exists
    const existingUser = await query(
      'SELECT id FROM users WHERE email = $1 OR username = $2',
      [email, username]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).render('auth/register', {
        title: 'Register',
        errors: [{ msg: 'Username or email already exists' }],
        formData: req.body
      });
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create user
    const result = await query(
      'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email',
      [username, email, passwordHash]
    );

    const newUser = result.rows[0];

    // Create empty portfolio for user
    await query(
      'INSERT INTO portfolios (user_id) VALUES ($1)',
      [newUser.id]
    );

    // Log activity
    await query(
      'INSERT INTO activities (user_id, activity_type, description, points_earned) VALUES ($1, $2, $3, $4)',
      [newUser.id, 'registration', 'Joined Portfolio Pet', 10]
    );

    // Set session
    req.session.user = {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email
    };

    res.redirect('/dashboard');
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).render('auth/register', {
      title: 'Register',
      errors: [{ msg: 'An error occurred during registration' }],
      formData: req.body
    });
  }
};

// Login user
const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render('auth/login', {
      title: 'Login',
      errors: errors.array(),
      formData: req.body
    });
  }

  const { email, password } = req.body;

  try {
    // Find user
    const result = await query(
      'SELECT id, username, email, password_hash, is_active FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(400).render('auth/login', {
        title: 'Login',
        errors: [{ msg: 'Invalid email or password' }],
        formData: req.body
      });
    }

    const user = result.rows[0];

    if (!user.is_active) {
      return res.status(400).render('auth/login', {
        title: 'Login',
        errors: [{ msg: 'Account is deactivated' }],
        formData: req.body
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      return res.status(400).render('auth/login', {
        title: 'Login',
        errors: [{ msg: 'Invalid email or password' }],
        formData: req.body
      });
    }

    // Update last login
    await query(
      'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    // Set session
    req.session.user = {
      id: user.id,
      username: user.username,
      email: user.email
    };

    res.redirect('/dashboard');
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).render('auth/login', {
      title: 'Login',
      errors: [{ msg: 'An error occurred during login' }],
      formData: req.body
    });
  }
};

// Logout user
const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.redirect('/');
  });
};

// Show registration page
const showRegister = (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }
  res.render('auth/register', { title: 'Register', errors: [], formData: {} });
};

// Show login page
const showLogin = (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }
  res.render('auth/login', { title: 'Login', errors: [], formData: {} });
};

module.exports = {
  register,
  login,
  logout,
  showRegister,
  showLogin
};
