# 🍅 Pomardo - Premium Pomodoro Productivity App

A beautiful, feature-rich Pomodoro timer web application built with React, deployed on Netlify, and powered by Neon PostgreSQL database.

## ✨ Features

### 🎯 Core Features
- **Pomodoro Timer** with customizable durations
  - Work sessions (default: 25 mins)
  - Short breaks (default: 5 mins)
  - Long breaks (default: 15 mins)
  - Circular and bar-style timer UI with animations
  - Auto-start next session option
  - Sound notifications with volume control

### 📓 Task Management
- Create, edit, and delete tasks
- Subtasks support
- Category system with custom colors
- Estimated vs completed Pomodoros tracking
- Drag & drop task reordering
- Kanban board (Todo → Doing → Done)
- Per-task detail screen with Markdown notes
- All data stored in Neon PostgreSQL

### 📊 Analytics Dashboard
- Daily/Weekly/Monthly summaries
- Productivity heatmap (GitHub-style)
- Work vs Break time pie charts
- Session timeline view
- Streak tracking
- Peak productivity hours analysis
- Total focused minutes
- Category breakdown

### 🎧 Deep Focus Mode
- Fullscreen mode
- Ambient sound mixer (Rain, Wind, Café, White Noise)
- Theme dimming
- Breathing exercise animation
- Minimal UI mode

### 🚫 Distraction Control
- Auto-pause on tab switch
- Idle detection with configurable timeout
- Break overlimit warnings
- Streak protection confirmations

### 🎮 Gamification
- XP system with leveling
- Achievement badges
- Daily/weekly streak tracking
- Milestone celebrations with confetti animations

### 🎨 Customization
- Multiple themes (Light, Dark, AMOLED, Gradient)
- Custom accent colors
- Custom wallpapers
- Sound pack selection
- Timer style selection (Circular/Bar)
- Font selector

### 📝 Notes & Journal
- Daily journal entries
- Markdown editor support
- Tag system
- Export as TXT, MD, or PDF

### 🔐 Workspaces
- Multiple workspace support
- Workspace-specific settings
- Dedicated task lists per workspace
- Custom themes per workspace
- Analytics per workspace

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI framework
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Zustand** - State management
- **Framer Motion** - Animations
- **Recharts** - Charts and analytics
- **React Router** - Navigation
- **dnd-kit** - Drag and drop
- **React Markdown** - Markdown rendering
- **React Hot Toast** - Notifications

### Backend
- **Netlify Functions** - Serverless API
- **Neon PostgreSQL** - Database
- **Prisma** - ORM
- **Netlify Identity** - Authentication

## 📦 Installation

### Prerequisites
- Node.js 20+
- Neon PostgreSQL account
- Netlify account

### 1. Clone the repository

```bash
git clone https://github.com/siva1408/pomardo.git
cd pomardo
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="postgresql://user:password@host.neon.tech/database?sslmode=require"
NETLIFY_SITE_URL="https://your-site.netlify.app"
```

### 4. Set up the database

```bash
# Generate Prisma Client
npm run prisma:generate

# Push schema to database
npm run prisma:push

# Or run migrations
npm run prisma:migrate
```

### 5. Run development server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## 🚀 Deployment

### Deploy to Netlify

1. **Connect your repository to Netlify**
   - Go to [Netlify](https://netlify.com)
   - Click "New site from Git"
   - Select your repository

2. **Configure build settings**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`

3. **Add environment variables**
   - Go to Site settings → Environment variables
   - Add `DATABASE_URL` with your Neon connection string

4. **Enable Netlify Identity** (optional)
   - Go to Site settings → Identity
   - Click "Enable Identity"

5. **Deploy!**
   - Push to your main branch
   - Netlify will automatically build and deploy

## 🗄️ Database Schema

The app uses the following main tables:

- `users` - User accounts
- `tasks` - User tasks with Pomodoro tracking
- `subtasks` - Task subtasks
- `task_notes` - Markdown notes for tasks
- `task_categories` - Task categories with colors
- `sessions` - Work and break session logs
- `daily_stats` - Daily productivity statistics
- `streaks` - Streak tracking
- `achievements` - Available achievements
- `user_achievements` - Unlocked user achievements
- `xp_history` - XP gain history
- `user_settings` - User preferences
- `workspaces` - User workspaces
- `workspace_settings` - Workspace-specific settings
- `notes` - Daily journal entries
- `note_tags` - Note tagging system

## 📁 Project Structure

```
pomardo/
├── src/
│   ├── components/
│   │   ├── Timer/           # Timer components
│   │   ├── Tasks/           # Task management
│   │   ├── Analytics/       # Analytics dashboard
│   │   ├── Layout/          # Layout components
│   │   └── UI/              # Reusable UI components
│   ├── store/               # Zustand stores
│   ├── utils/               # Utility functions
│   ├── App.jsx              # Main app component
│   └── index.css            # Global styles
├── netlify/
│   └── functions/           # Serverless API functions
├── prisma/
│   └── schema.prisma        # Database schema
├── netlify.toml             # Netlify configuration
└── package.json
```

## 🎯 Usage

### Starting a Pomodoro Session

1. Navigate to the Timer page
2. Select a task (optional)
3. Click "Start" to begin a work session
4. Timer will automatically switch to break when complete
5. Repeat!

### Managing Tasks

1. Go to the Tasks page
2. Click "Add Task" to create a new task
3. Drag tasks between columns (Todo/Doing/Done)
4. Click a task to view details and add notes
5. Track Pomodoros completed for each task

### Viewing Analytics

1. Navigate to Analytics
2. Select time period (Day/Week/Month)
3. View your productivity stats, charts, and insights
4. Track your streak and achievements

### Customizing Settings

1. Go to Settings
2. Adjust timer durations
3. Choose your theme and accent color
4. Configure sound and notification preferences
5. Set up distraction control features

## 🔧 Configuration

### Timer Settings
- Work duration: 1-60 minutes
- Short break: 1-30 minutes
- Long break: 5-60 minutes
- Long break interval: After X Pomodoros

### Distraction Control
- Auto-pause on tab switch
- Idle detection timeout
- Break overlimit warnings
- Streak protection

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - feel free to use this project for your own purposes.

## 🙏 Acknowledgments

- Inspired by [Session](https://www.stayinsession.com/) and [Forest](https://www.forestapp.cc/)
- Built with modern web technologies
- Deployed on Netlify with Neon PostgreSQL

## 📧 Support

For issues or questions, please open an issue on GitHub.

---

Made with ❤️ and ☕ using the Pomodoro Technique
