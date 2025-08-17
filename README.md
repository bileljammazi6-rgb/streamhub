# 🚀 StreamHub Empire

A modern, feature-rich streaming platform built with React, TypeScript, and Tailwind CSS. StreamHub Empire combines movie streaming, AI chat, gaming, and social features in one comprehensive entertainment application.

## ✨ Features

### 🎬 **Content Streaming**
- **Movies & TV Series** - Browse and watch content
- **TMDB Integration** - Real-time movie data and metadata
- **Multiple Watch Links** - Various streaming options
- **Content Ratings** - User-driven rating system

### 🤖 **AI Chat Assistant**
- **Gemini AI Integration** - Powered by Google's Generative AI
- **Entertainment Focused** - Get recommendations and answers
- **Real-time Chat** - Interactive AI conversations

### 🎮 **Gaming Hub**
- **Multiple Games** - Snake, Memory, Tetris, and Puzzle games
- **Score Tracking** - Save and compare game scores
- **Leaderboards** - Compete with other users

### 👥 **Social Features**
- **User Profiles** - Personalized user experience
- **Watch Parties** - Watch content together with friends
- **Live Comments** - Real-time chat during streaming
- **Social Feed** - Share thoughts and recommendations

### 🔐 **Authentication & Security**
- **Supabase Auth** - Secure user authentication
- **User Management** - Profile creation and management
- **Row Level Security** - Data protection and privacy

## 🛠️ Tech Stack

- **Frontend:** React 18 + TypeScript
- **Styling:** Tailwind CSS + Framer Motion
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **AI:** Google Gemini API
- **Movie Data:** TMDB API
- **Build Tool:** Vite
- **Deployment:** Netlify

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account
- Google Gemini API key
- TMDB API key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/streamhub-empire.git
   cd streamhub-empire
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file:
   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key
   VITE_TMDB_API_KEY=your_tmdb_api_key
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

## 🌐 Live Demo

**StreamHub Empire is live at:** [https://streamhub-empire.netlify.app](https://streamhub-empire.netlify.app)

## 📱 Screenshots

### Home Page
- Trending movies and TV shows
- Quick stats and hero section
- Modern gradient design

### AI Chat
- Floating chat interface
- Real-time AI responses
- Entertainment-focused conversations

### Gaming Hub
- Multiple game options
- Score tracking
- Interactive gameplay

## 🔧 Configuration

### API Keys Setup

1. **Google Gemini API**
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Add to environment variables

2. **TMDB API**
   - Visit [TMDB](https://www.themoviedb.org/settings/api)
   - Request an API key
   - Add to environment variables

3. **Supabase**
   - Create a new project at [Supabase](https://supabase.com)
   - Get your project URL and anon key
   - Add to environment variables

### Database Setup

1. **Run the database schema**
   ```sql
   -- Use the streamhub_complete_database.sql file
   -- Import it into your Supabase project
   ```

2. **Enable Row Level Security (RLS)**
   - All tables have RLS policies configured
   - Users can only access their own data

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── AI/             # AI chat components
│   ├── Auth/           # Authentication components
│   ├── Feed/           # Social feed components
│   ├── Games/          # Gaming components
│   ├── Import/         # Content import components
│   ├── Layout/         # Layout and navigation
│   ├── Movies/         # Movie-related components
│   ├── Profile/        # User profile components
│   ├── Search/         # Search functionality
│   └── WatchParty/     # Watch party components
├── config/             # Configuration files
├── contexts/           # React contexts
├── data/               # Static data and constants
├── lib/                # Utility libraries and API clients
├── types/              # TypeScript type definitions
└── App.tsx             # Main application component
```

## 🚀 Deployment

### Netlify (Recommended)

1. **Connect your GitHub repository**
2. **Set environment variables** in Netlify dashboard
3. **Deploy automatically** on every push

### Manual Deployment

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Upload dist/ folder** to your hosting provider

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **TMDB** for movie and TV show data
- **Google Gemini** for AI capabilities
- **Supabase** for backend services
- **React** and **Vite** communities

## 📞 Support

If you have any questions or need help:

- **Issues:** Create an issue on GitHub
- **Discussions:** Use GitHub Discussions
- **Email:** [your-email@example.com]

---

**Made with ❤️ by [Your Name]**

⭐ **Star this repository if you find it helpful!**
