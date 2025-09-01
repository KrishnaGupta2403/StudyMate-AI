# StudyMate - AI-Powered Learning Platform

A comprehensive Next.js application that transforms your study experience with AI-powered flashcards, interactive mock tests, voice assistant, and advanced analytics.

## 🚀 Features

### ✨ Core Features
- **AI-Powered Flashcard Generation**: Upload PDF/TXT files and automatically generate Q&A pairs
- **Interactive Mock Tests**: Practice with difficulty-based quizzes (Easy, Medium, Hard)
- **Voice Assistant**: Navigate the app and control flashcards with voice commands
- **Text-to-Speech**: Listen to flashcards being read aloud
- **Smart Theme Generation**: AI-generated themes that match your content
- **Progress Tracking**: Detailed analytics and performance insights
- **User Profiles**: Editable profiles with learning statistics

### 🎯 Pages & Navigation
- **Home**: Animated landing page with user profile section
- **Dashboard**: Comprehensive analytics with charts and progress tracking
- **Flashcards**: File upload, AI generation, and interactive viewing
- **Mock Tests**: Difficulty-based testing with timer and results review
- **Profile**: User information, statistics, and recent activity

### 🎨 UI/UX Features
- **Smooth Animations**: Framer Motion powered transitions and interactions
- **Responsive Design**: Mobile-first approach with TailwindCSS
- **Modern UI**: Clean, card-based design with 2xl rounded corners
- **Dark/Light Themes**: Dynamic theming support
- **Voice Navigation**: Hands-free app navigation

## 🛠 Tech Stack

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **TailwindCSS**: Utility-first CSS framework
- **Framer Motion**: Animation library
- **Lucide React**: Icon library

### Backend & Services
- **Supabase**: Authentication, database, and storage
- **Google Gemini API**: AI theme generation
- **n8n**: Workflow automation for file processing
- **Web Speech API**: Voice recognition and text-to-speech

### Development Tools
- **ESLint**: Code linting
- **PostCSS**: CSS processing
- **React Dropzone**: File upload handling

## 📋 Prerequisites

Before running this application, you need:

1. **Node.js** (v18 or higher)
2. **Supabase Account** with a project
3. **Google Gemini API Key**
4. **n8n Instance** (self-hosted or cloud)

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd StudyMate
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
N8N_WEBHOOK_URL=your_n8n_webhook_url
GEMINI_API_KEY=your_gemini_api_key
```

### 3. Database Setup

Run the following SQL in your Supabase SQL Editor:

```sql
-- Create flashcards table
CREATE TABLE IF NOT EXISTS flashcards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  theme_id UUID,
  created_at TIMESTAMP DEFAULT now()
);

-- Create themes table
CREATE TABLE IF NOT EXISTS themes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  colors JSONB NOT NULL,
  icon TEXT NOT NULL,
  style TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

-- Create tests table
CREATE TABLE IF NOT EXISTS tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  score INT NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE tests ENABLE ROW LEVEL SECURITY;

-- Create policies for flashcards
CREATE POLICY "Users can view their own flashcards" ON flashcards
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own flashcards" ON flashcards
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own flashcards" ON flashcards
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own flashcards" ON flashcards
  FOR DELETE USING (auth.uid() = user_id);

-- Create policies for themes
CREATE POLICY "Users can view themes" ON themes
  FOR SELECT USING (true);

CREATE POLICY "Users can insert themes" ON themes
  FOR INSERT WITH CHECK (true);

-- Create policies for tests
CREATE POLICY "Users can view their own tests" ON tests
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tests" ON tests
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tests" ON tests
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tests" ON tests
  FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_flashcards_user_id ON flashcards(user_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_theme_id ON flashcards(theme_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_created_at ON flashcards(created_at);
CREATE INDEX IF NOT EXISTS idx_tests_user_id ON tests(user_id);
CREATE INDEX IF NOT EXISTS idx_tests_subject ON tests(subject);
CREATE INDEX IF NOT EXISTS idx_tests_created_at ON tests(created_at);
```

### 4. n8n Workflow Setup

Configure your n8n workflow with the following nodes:

1. **Webhook Trigger**: Receives uploaded files
2. **File Extract**: Extracts text from PDF/TXT files
3. **Q&A Generator**: Generates Q&A pairs (using OpenAI or custom function)
4. **Supabase Insert**: Inserts flashcards into database
5. **Respond to Webhook**: Returns Q&A JSON to frontend

Example workflow configuration available in `n8n-workflow-example.json`.

### 5. Run the Application

```bash
npm run dev
```

Visit `http://localhost:3000` to see your application.

## 📁 Project Structure

```
StudyMate/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── upload/        # File upload endpoint
│   │   └── flashcards/    # Flashcard management
│   ├── dashboard/         # Dashboard page
│   ├── flashcards/        # Flashcards page
│   ├── mock-tests/        # Mock tests page
│   ├── profile/           # Profile page
│   ├── login/             # Login page
│   ├── register/          # Registration page
│   ├── demo/              # Demo page
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # Reusable components
│   ├── Navbar.tsx         # Navigation bar
│   └── FlashcardViewer.tsx # Flashcard viewer modal
├── contexts/              # React contexts
│   └── AuthContext.tsx    # Authentication context
├── lib/                   # Utility libraries
│   ├── supabase.ts        # Supabase client
│   └── gemini.ts          # Gemini API integration
├── public/                # Static assets
└── package.json           # Dependencies and scripts
```

## 🎮 Voice Commands

The application supports voice commands for hands-free navigation:

### Global Navigation
- "Go to Home"
- "Go to Dashboard"
- "Open Flashcards"
- "Start Mock Test"
- "Open Profile"
- "Sign Out"

### Flashcard Controls
- "Next card"
- "Previous card"
- "Flip card"
- "Read card"
- "Reset"

## 🔧 Configuration

### Customizing Themes

Themes are generated using the Gemini API. You can customize the prompt in `lib/gemini.ts`:

```typescript
const prompt = `Generate a JSON theme for flashcards about ${topic}. 
The response should include:
- name: A creative theme name
- colors: { bg: background color, text: text color }
- icon: An appropriate emoji
- style: Theme style description`
```

### Adding New Features

1. **New Pages**: Create new directories in `app/`
2. **Components**: Add reusable components in `components/`
3. **API Routes**: Create new endpoints in `app/api/`
4. **Database**: Update schema and types in `lib/supabase.ts`

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically

### Other Platforms

The application can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) for the amazing React framework
- [Supabase](https://supabase.com/) for backend services
- [Google Gemini](https://ai.google.dev/) for AI capabilities
- [Framer Motion](https://www.framer.com/motion/) for animations
- [TailwindCSS](https://tailwindcss.com/) for styling

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-repo/issues) page
2. Create a new issue with detailed information
3. Contact the development team

---

**Happy Learning! 🎓✨**
