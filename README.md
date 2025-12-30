# Encore 🎵

**Your Personal Concert Diary** — A full-stack web application for tracking, rating, and discovering live music experiences.

![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white)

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
