# Encore 🎵

**Your Personal Concert Diary** — A full-stack web application for tracking, rating, and discovering live music experiences.

🌐 **Live Site:** [https://databases-webapp.lovable.app](https://databases-webapp.lovable.app)

![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white)

---

## 📋 Project Background

This application was originally built as a **locally-hosted database web application** for a university databases course. It has since been migrated to cloud hosting:

- **Lovable** — For hosting the frontend and seamless deployment
- **Supabase** — For cloud-hosted PostgreSQL database with authentication and Row Level Security

**Important:** The core content, data, and functionality remain exactly the same as the original project. Only the hosting infrastructure has changed—the application logic, database schema, artist data, and user experience are all preserved from the original implementation.

This transition from local development to production-ready cloud deployment demonstrates the full lifecycle of a database-driven web application.

---

## 🎵 What is Encore?

Encore is your personal concert journal. If you've ever left an amazing show thinking "I never want to forget this," Encore is for you.

Log every concert you attend—from stadium tours to intimate club shows—and build a complete history of your live music experiences. Rate shows, add notes, track statistics, and see what concerts other music fans are discovering.

### Who is Encore For?
- 🎸 Music lovers who want to remember every show they've attended
- 🎤 Concert-goers tracking how many unique artists they've seen live
- ✈️ People who travel for music and want to log international shows
- 👥 Anyone curious about what concerts others in the community are experiencing

---

## 🎯 User Experience

### Getting Started
1. **Create an account** — Simple email/password signup with immediate access
2. **Log your first concert** — Easy form to record shows you've attended
3. **View your history** — See all your logged concerts in one place
4. **Track your stats** — Watch your concert count grow over time
5. **Explore the community** — See what concerts others have attended

### Dashboard at a Glance
Your personal dashboard shows:
- Total concerts attended
- Unique artists you've seen
- Countries you've experienced live music in
- Your average rating across all shows
- Quick action buttons to log a new concert or view history

### Logging a Concert
1. Search for the artist from a database of 50+ pre-populated artists
2. Enter the venue name (e.g., "Madison Square Garden")
3. Add the city and country
4. Pick the concert date
5. Rate it 1-5 stars
6. Add optional notes about the experience
7. Save — it's instantly added to your history

### Your Concert History
- View all concerts in a clean card-based layout
- Filter by year to see shows from specific periods
- Filter by country to track international concerts
- Filter by rating to find your highest-rated experiences
- See artist images, venue details, and your personal notes

### Visual Design
- Clean, modern dark-themed interface with purple/blue gradients
- Mobile-responsive design for phones, tablets, and desktop
- Card-based layouts for easy scanning
- Star rating system for quick visual reference

---

## 🔐 Demo Access

Experience the app without creating an account:

| Email | Password |
|-------|----------|
| `test1@gmail.com` | `test@1234` |

> **Note:** You're also welcome to create your own account to explore the full signup flow and personalized experience.

---

## 📖 About

Encore is a concert tracking application that allows music enthusiasts to:

- **Log concerts** they've attended with details like venue, location, date, and personal ratings
- **Build a personal concert history** with statistics and insights
- **Discover** what concerts other users in the community have attended
- **Track artists** across multiple performances and locations

---

## ✨ Features

### Authentication & User Management
- Email/password authentication with secure signup and login
- Password reset functionality via email
- User profiles with customizable display names

### Concert Tracking
- Log concerts with comprehensive details:
  - Artist (searchable database with 50+ pre-populated artists)
  - Venue name
  - City and Country
  - Concert date
  - Rating (1-5 stars)
  - Personal notes
- Add new artists to the database if not already listed

### Dashboard & Analytics
- **Personal Statistics:**
  - Total concerts attended
  - Unique artists seen
  - Countries visited
  - Average concert rating
- Quick action buttons for common tasks
- Recent concert activity feed

### Filtering & Discovery
- Filter concerts by rating (1-5 stars or unrated)
- Filter by year and country
- Community discovery feed to see what others are listening to
- Separate filters for personal concerts and community concerts

### Concert Management
- View all logged concerts with pagination
- Delete concerts with confirmation dialog
- Edit and update concert details

---

## 🛠 Tech Stack

### Frontend
- **React 18** — UI library with hooks and functional components
- **TypeScript** — Type-safe JavaScript
- **Vite** — Fast build tool and dev server
- **React Router v6** — Client-side routing with protected routes

### Styling
- **Tailwind CSS** — Utility-first CSS framework
- **shadcn/ui** — Accessible, customizable component library
- **Lucide React** — Icon library

### Backend (Supabase)
- **PostgreSQL** — Relational database
- **Row Level Security (RLS)** — Database-level access control
- **Supabase Auth** — Authentication and user management

### State Management & Data Fetching
- **TanStack Query (React Query)** — Server state management
- **Zod** — Schema validation for forms

---

## 🗄 Database Schema

```
┌─────────────────────────────────────────────────────────────────┐
│                          profiles                                │
├─────────────────────────────────────────────────────────────────┤
│ id (uuid, PK)                                                   │
│ user_id (uuid, FK → auth.users)                                 │
│ first_name (text)                                               │
│ last_name (text)                                                │
│ nickname (text)                                                 │
│ created_at, updated_at (timestamp)                              │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                          artists                                 │
├─────────────────────────────────────────────────────────────────┤
│ id (uuid, PK)                                                   │
│ name (text)                                                     │
│ country (text)                                                  │
│ image_url (text)                                                │
│ spotify_id (text)                                               │
│ created_by (uuid)                                               │
│ created_at (timestamp)                                          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      artist_genres                               │
├─────────────────────────────────────────────────────────────────┤
│ id (uuid, PK)                                                   │
│ artist_id (uuid, FK → artists)                                  │
│ genre (text)                                                    │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    user_artist_tracking                          │
├─────────────────────────────────────────────────────────────────┤
│ id (uuid, PK)                                                   │
│ user_id (uuid, FK → auth.users)                                 │
│ artist_id (uuid, FK → artists)                                  │
│ venue (text)                                                    │
│ city (text)                                                     │
│ country (text)                                                  │
│ concert_date (date)                                             │
│ rating (integer, 1-5)                                           │
│ notes (text)                                                    │
│ created_at, updated_at (timestamp)                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🛣 Application Routes

| Route | Description | Auth Required |
|-------|-------------|---------------|
| `/` | Landing page with feature overview | No |
| `/auth` | Login, signup, and password reset | No |
| `/dashboard` | User dashboard with stats and recent activity | Yes |
| `/tracker` | Log new concerts | Yes |
| `/my-artists` | View all personal concert history with filters | Yes |
| `/discover` | Browse community concert activity | Yes |
| `/delete-concerts` | Manage and delete logged concerts | Yes |
| `/settings` | Account settings and password change | Yes |

---

## 🔒 Security Features

- **Row Level Security (RLS)** — All database tables have RLS policies ensuring users can only access their own data
- **Protected Routes** — React Router guards prevent unauthorized access to authenticated pages
- **Input Validation** — Zod schemas validate all form inputs before submission
- **Secure Authentication** — Passwords handled securely through Supabase Auth (never stored in plain text)

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd encore

# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui components (Button, Card, Dialog, etc.)
│   ├── NavLink.tsx      # Navigation link component
│   └── ProtectedRoute.tsx # Auth guard wrapper
├── hooks/
│   ├── useAuth.tsx      # Authentication hook
│   ├── use-toast.ts     # Toast notification hook
│   └── use-mobile.tsx   # Mobile detection hook
├── integrations/
│   └── supabase/
│       ├── client.ts    # Supabase client configuration
│       └── types.ts     # Auto-generated TypeScript types
├── pages/
│   ├── Landing.tsx      # Marketing landing page
│   ├── Auth.tsx         # Authentication page
│   ├── Dashboard.tsx    # Main dashboard
│   ├── Tracker.tsx      # Concert logging form
│   ├── MyArtists.tsx    # Personal concert history
│   ├── Discover.tsx     # Community feed
│   ├── DeleteConcerts.tsx # Concert management
│   └── Settings.tsx     # User settings
├── lib/
│   └── utils.ts         # Utility functions
└── App.tsx              # Main app with routing
```

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤️ using React, TypeScript, and Supabase
</p>
