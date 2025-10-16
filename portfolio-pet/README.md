# 🐾 Portfolio Pet

**Gamified Tamagotchi-Style Virtual Pet for Investment Portfolio Tracking**

Transform your investment journey into an interactive adventure! Portfolio Pet is a web application that links a virtual pet to your investment portfolio performance. Watch your pet grow, evolve, and react based on your portfolio's gains and losses.

## 🎯 Features

### Core Functionality
- **Virtual Pet System**: Create and care for your own virtual pet
- **Portfolio Integration**: Pet's mood and health reflect portfolio performance
- **Evolution System**: Pet evolves through 5 stages as you level up
- **Gamification**: Earn achievements, points, and rewards
- **Interactive Care**: Feed, play with, and nurture your pet
- **Real-time Stats**: Track health, happiness, hunger, and experience

### Gamification Mechanics
- **15+ Achievements** to unlock
- **Level System** with experience points
- **Evolution Stages**: Egg → Baby → Teen → Adult → Master
- **Activity Logging**: Track all your interactions
- **Portfolio Simulation**: Test features with mock data

## 🛠️ Tech Stack

- **Backend**: Node.js with Express.js
- **Database**: PostgreSQL
- **Frontend**: EJS Templates + Vanilla JavaScript
- **Authentication**: bcrypt + express-session
- **Security**: Helmet, rate limiting, input validation
- **Deployment**: Railway (backend + DB) / Vercel (frontend)

## 📋 Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## 🚀 Getting Started

### 1. Clone the Repository

```bash
cd portfolio-pet
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://username:password@localhost:5432/portfolio_pet
SESSION_SECRET=your-super-secret-session-key
```

### 4. Database Setup

Initialize the database schema:

```bash
npm run init-db
```

Seed with achievements data:

```bash
npm run seed-db
```

### 5. Run the Application

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Visit `http://localhost:3000` in your browser!

## 📊 Database Schema

### Core Tables

**users**
- User authentication and profile data
- Tracks login history and account status

**portfolios**
- Portfolio value and performance metrics
- Daily changes and total gain/loss tracking

**pets**
- Pet attributes (health, happiness, hunger)
- Level, experience, and evolution stage
- Last interaction timestamps

**achievements**
- Achievement definitions and requirements
- Reward points for each achievement

**user_achievements**
- Tracks which achievements users have unlocked
- Unlock timestamps

**activities**
- Logs all user actions
- Points earned for each activity

**portfolio_history**
- Historical portfolio values
- Used for charts and trend analysis

**pet_interactions**
- Logs all pet interactions (feed, play)
- Tracks effects on pet stats

## 🎮 How It Works

### Pet Mechanics

1. **Health** (0-100%)
   - Decreases if hunger is too high
   - Increases when you feed the pet
   - Affected by portfolio performance

2. **Happiness** (0-100%)
   - Increases with positive portfolio days
   - Decreases with negative portfolio days
   - Boosted by playing with pet

3. **Hunger** (0-100%)
   - Increases over time
   - Decreases when fed
   - Slightly increases when playing

4. **Experience & Levels**
   - Gain XP from portfolio updates and interactions
   - Level up every 100 XP × current level
   - Higher levels unlock evolution stages

### Portfolio Integration

- **Positive Days**: Pet becomes happier, gains experience
- **Negative Days**: Pet becomes sad
- **Inactivity**: Pet's stats gradually decline
- **Milestones**: Unlock achievements for portfolio goals

### Achievements

Unlock achievements by:
- Creating your first pet
- Reaching level milestones
- Achieving portfolio gains
- Maintaining streaks
- Interacting with your pet

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **Session Management**: Secure, HTTP-only cookies
- **Rate Limiting**: Prevents API abuse
- **Input Validation**: express-validator on all inputs
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Helmet.js security headers
- **CSRF Protection**: Session-based authentication

## 📡 API Endpoints

### Authentication
- `GET /auth/register` - Registration page
- `POST /auth/register` - Create new account
- `GET /auth/login` - Login page
- `POST /auth/login` - Authenticate user
- `GET /auth/logout` - Logout user

### Pet Management
- `GET /api/pet` - Get user's pet data
- `POST /api/pet/create` - Create new pet
- `POST /api/pet/feed` - Feed the pet
- `POST /api/pet/play` - Play with pet
- `POST /api/pet/update` - Update pet from portfolio

### Portfolio
- `GET /api/portfolio` - Get portfolio data
- `POST /api/portfolio/update` - Update portfolio value
- `GET /api/portfolio/history` - Get historical data
- `POST /api/portfolio/simulate` - Simulate portfolio change (demo)

### Achievements
- `GET /api/achievements` - Get all achievements
- `GET /api/achievements/unlocked` - Get user's unlocked achievements

### Pages
- `GET /` - Landing page
- `GET /dashboard` - User dashboard
- `GET /pet` - Pet management page
- `GET /portfolio` - Portfolio overview
- `GET /achievements` - Achievements page

## 🌐 Deployment

### Railway Deployment (Recommended for Backend + Database)

1. Create account on [Railway](https://railway.app)
2. Create new project
3. Add PostgreSQL database service
4. Connect GitHub repository
5. Set environment variables:
   - `DATABASE_URL` (auto-provided by Railway)
   - `SESSION_SECRET`
   - `NODE_ENV=production`
6. Deploy!

### Vercel Deployment (Alternative)

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Follow prompts
4. Set environment variables in dashboard

## 🎨 Customization

### Adding New Achievements

Edit `scripts/seedData.js` and add to the achievements array:

```javascript
{
  name: 'Achievement Name',
  description: 'Description',
  icon: '🏆',
  type: 'requirement_type',
  value: 10,
  points: 50
}
```

### Modifying Pet Evolution

Edit `controllers/petController.js` and update `EVOLUTION_STAGES`:

```javascript
const EVOLUTION_STAGES = {
  1: { name: 'Egg', emoji: '🥚', minLevel: 1 },
  // Add more stages...
};
```

### Styling

All styles are in `public/css/styles.css`. Modify CSS variables at the top:

```css
:root {
  --primary: #6366f1;
  --success: #10b981;
  /* etc... */
}
```

## 🧪 Testing

### Manual Testing Checklist

- [ ] User registration and login
- [ ] Pet creation
- [ ] Feed pet interaction
- [ ] Play with pet interaction
- [ ] Portfolio simulation
- [ ] Achievement unlocking
- [ ] Session persistence
- [ ] Responsive design on mobile

### Test User Flow

1. Register new account
2. Create a pet with a name
3. Simulate portfolio changes
4. Feed and play with pet
5. Check achievements page
6. View portfolio history

## 📈 Future Enhancements

- [ ] Real brokerage API integration (Alpaca, Robinhood, etc.)
- [ ] Multiple pet types with different personalities
- [ ] Social features (leaderboards, pet battles)
- [ ] NFT integration for unique pets
- [ ] Mobile app (React Native)
- [ ] Advanced analytics and insights
- [ ] Pet customization (accessories, colors)
- [ ] Trading mini-games
- [ ] Email/push notifications
- [ ] Multi-language support

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Check PostgreSQL is running
psql -U postgres

# Verify DATABASE_URL format
postgresql://username:password@host:port/database
```

### Port Already in Use
```bash
# Find and kill process
lsof -ti:3000 | xargs kill
```

### Session Issues
```bash
# Clear sessions table
psql -d portfolio_pet -c "DELETE FROM user_sessions;"
```

### Module Not Found
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 👥 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📞 Support

For issues or questions:
- Open an issue on GitHub
- Check existing documentation
- Review troubleshooting section

---

**Made with ❤️ for investors who want to make finance fun!**

🐾 Happy investing with your Portfolio Pet! 🐾
