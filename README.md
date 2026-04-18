# Nexus — Investor & Entrepreneur Platform

> **The all-in-one platform where great ideas meet serious capital.**  
> Entrepreneurs pitch, investors discover, deals get closed — all in one place.

---

## What is Nexus?

Nexus is a full-stack web platform that connects entrepreneurs seeking funding with investors looking for their next opportunity. It includes everything needed for a deal to go from first introduction to signed agreement:

- **Discover** investors or entrepreneurs filtered by sector, stage, and investment amount
- **Feed** — LinkedIn-style posts where entrepreneurs share updates, milestones, and funding asks
- **Meetings** — schedule, accept, reject, and join video calls with conflict detection
- **Video Calls** — full WebRTC video with screen sharing, in-call chat, raise hand, and pinnable tiles
- **Documents** — upload pitch decks, NDAs, term sheets; sign them digitally with e-signatures
- **Payments** — sandbox investment simulation with deposits, withdrawals, and transfers
- **Insights** — analytics dashboard for activity tracking

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS (custom cream/teal/gold theme) + CSS clamp() responsive system |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt + OTP email verification |
| Real-time | Socket.IO (WebRTC signaling + in-call chat + raise hand) |
| Video | WebRTC (peer-to-peer, no third-party service needed) |
| File Uploads | Multer (local storage) |
| Payments | Sandbox simulation (no Stripe required) |
| Email | Nodemailer + Gmail App Password |

---

## Project Structure

```
nexus/
├── backend/
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   └── socket.js          # Socket.IO events (WebRTC + chat + raise hand)
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── meeting.controller.js
│   │   ├── document.controller.js
│   │   ├── payment.controller.js
│   │   └── feed.controller.js
│   ├── middleware/
│   │   └── auth.middleware.js  # JWT protect middleware
│   ├── models/
│   │   ├── User.model.js
│   │   ├── Meeting.model.js
│   │   ├── Document.model.js
│   │   ├── Transaction.model.js
│   │   └── Post.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── meeting.routes.js
│   │   ├── document.routes.js
│   │   ├── payment.routes.js
│   │   └── feed.routes.js
│   ├── uploads/               # Multer file storage
│   ├── utils/
│   │   └── seed.js            # Demo data seeder
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── nexuslogo.jpg
    ├── src/
    │   ├── components/
    │   │   └── common/
    │   │       └── Layout.jsx  # Sidebar + topbar + mobile hamburger
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Landing.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Feed.jsx
    │   │   ├── Discover.jsx
    │   │   ├── Meetings.jsx
    │   │   ├── VideoCall.jsx
    │   │   ├── Documents.jsx
    │   │   ├── Payments.jsx
    │   │   ├── Insights.jsx
    │   │   └── Profile.jsx
    │   ├── services/
    │   │   └── api.js          # Axios instance + interceptors
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css           # 2600+ lines of responsive CSS with clamp()
    ├── .env.example
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- Git

### 1. Clone & install

```bash
# Backend
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
```env
MONGO_URI=mongodb://localhost:27017/nexus
# OR MongoDB Atlas:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/nexus

JWT_SECRET=your_super_secret_key_here_make_it_long
PORT=5000
CLIENT_URL=http://localhost:5173

# Optional — for OTP email verification
EMAIL_USER=your@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx
```

```bash
# Start backend
npm run dev
# Runs on http://localhost:5000
```

### 2. Seed demo data

```bash
cd backend
node utils/seed.js
```

This creates **10 users, 15 meetings, 10 documents, 25 transactions, 18 feed posts** with comments and likes.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `.env`:
```env
VITE_BACKEND_URL=http://localhost:5000
```

```bash
npm run dev
# Runs on http://localhost:5173
```

---

## Demo Accounts

All accounts use password: **`password123`**

### Investors

| Email | Name | Location | Focus | Range |
|-------|------|----------|-------|-------|
| james@nexus.demo | James Okafor | Lagos, Nigeria | FinTech, HealthTech, EdTech | $50K – $500K |
| sarah@nexus.demo | Sarah Chen | San Francisco, USA | AI/ML, SaaS, B2B | $200K – $3M |
| ahmed@nexus.demo | Ahmed Al-Rashid | Dubai, UAE | Logistics, E-Commerce, MENA | $500K – $10M |
| priya@nexus.demo | Priya Mehta | Mumbai, India | ClimaTech, AgriTech, GreenEnergy | $100K – $1.5M |
| lena@nexus.demo | Lena Hoffmann | Berlin, Germany | Marketplace, Consumer Apps | $150K – $2M |

### Entrepreneurs

| Email | Name | Startup | Industry | Seeking |
|-------|------|---------|----------|---------|
| hania@nexus.demo | Hania Malik | MedFlow AI | HealthTech | $500K |
| carlos@nexus.demo | Carlos Rivera | GreenRoute | LogisTech | $1.2M |
| fatima@nexus.demo | Fatima Al-Zahrawi | Madrasa.io | EdTech | $1.5M |
| kwame@nexus.demo | Kwame Asante | PayBridge | FinTech | $3M |
| usman@nexus.demo | Usman Tariq | EdNext | EdTech | $350K |

---

## Features Overview

### Authentication
- JWT-based login/register
- bcrypt password hashing (12 rounds)
- Email OTP verification via Nodemailer
- Role-based access: `investor` or `entrepreneur`
- Persistent login via localStorage

### Feed
- Entrepreneurs post updates, milestones, funding asks
- Post types: Update / Seeking Funding / Milestone
- Image upload with Multer
- Likes, comments, replies, delete (own posts/comments)
- Investors see "Express Interest" on funding posts
- Filter by post type

### Discover
- Browse all platform members
- Filter by role (investor / entrepreneur)
- Filter by amount range (7 presets + custom min/max)
- Filter by startup stage (idea / mvp / growth / scaling)
- Search by name, bio, industry, location, startup name
- One-click meeting scheduling from profile card

### Meetings
- Schedule meetings (verification gate — email must be verified)
- Conflict detection on backend
- Accept / reject / delete meetings
- Tabs: Upcoming / Pending / Past / All
- Auto-prefill participant when coming from Discover
- Join video call button on accepted upcoming meetings

### Video Calls (WebRTC)
- Peer-to-peer video via WebRTC + Socket.IO signaling
- Screen sharing (replaces video track on all peers)
- In-call chat with real-time Socket.IO broadcast
- Raise hand (visible to all participants)
- Participant panel with hand-raised indicators
- Pinnable tiles — pin any participant to fullscreen
- Grid layouts: 1 / 2 / 4 / many — auto-adapts
- Mute mic / stop video
- Fullscreen toggle
- Copy room ID

### Documents
- Upload any file type via drag & drop
- Categories: Pitch Deck / Term Sheet / NDA / Contract / Financial / Other
- Share with specific users
- Canvas-based e-signature
- Status tracking: Draft / Shared / Signed / Archived
- Version numbering

### Payments (Sandbox)
- Deposit up to $1,000,000
- Withdraw (balance checked — can't overdraft)
- Transfer to any platform user with note
- Full transaction history with status badges
- Balance updates instantly after every transaction
- No real money — clearly marked as sandbox

### Profile
- Edit all personal info
- Role-specific fields (startup details for entrepreneurs, investment range for investors)
- Email OTP verification flow
- Avatar with auto-generated color based on name

### Dashboard
- Greeting card with time-of-day message
- Stat cards: meetings, documents, balance, network size
- Upcoming meetings list
- Recent documents
- Recent transactions

### Insights
- Platform activity analytics
- Meeting stats breakdown
- Transaction volume charts

---

## API Reference

### Auth
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/auth/me` | Yes | Get current user |
| POST | `/api/auth/send-otp` | Yes | Send email verification OTP |
| POST | `/api/auth/verify-otp` | Yes | Verify OTP, marks email verified |

### Users
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/users` | Yes | List users (filter by role, limit) |
| GET | `/api/users/:id` | Yes | Get user profile |
| PUT | `/api/users/profile` | Yes | Update own profile |

### Meetings
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/meetings` | Yes | Schedule meeting (verified only) |
| GET | `/api/meetings` | Yes | Get my meetings |
| PUT | `/api/meetings/:id/status` | Yes | Accept / reject / cancel |
| DELETE | `/api/meetings/:id` | Yes | Delete (organizer only) |

### Documents
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/documents` | Yes | Upload document |
| GET | `/api/documents` | Yes | Get my documents |
| PUT | `/api/documents/:id` | Yes | Update document |
| POST | `/api/documents/:id/sign` | Yes | E-sign document |
| DELETE | `/api/documents/:id` | Yes | Delete document |

### Payments
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/payments/deposit` | Yes | Add funds (max $1M) |
| POST | `/api/payments/withdraw` | Yes | Remove funds (balance checked) |
| POST | `/api/payments/transfer` | Yes | Send to another user |
| GET | `/api/payments/history` | Yes | Transaction history + balance |

### Feed
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/feed` | Yes | Get posts (paginated, filterable) |
| POST | `/api/feed` | Yes | Create post (with optional image) |
| POST | `/api/feed/:id/like` | Yes | Toggle like |
| POST | `/api/feed/:id/comment` | Yes | Add comment |
| DELETE | `/api/feed/:id` | Yes | Delete post (author only) |
| DELETE | `/api/feed/:id/comment/:cid` | Yes | Delete comment (author only) |

---

## Socket.IO Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `join-room` | Client → Server | Join video call room |
| `existing-participants` | Server → Client | List of others in room |
| `user-joined` | Server → Client | New participant joined |
| `offer` | Client ↔ Server | WebRTC offer |
| `answer` | Client ↔ Server | WebRTC answer |
| `ice-candidate` | Client ↔ Server | ICE candidate exchange |
| `leave-room` | Client → Server | Leave video call |
| `user-left` | Server → Client | Participant left |
| `chat-message` | Client ↔ Server | In-call chat message |
| `raise-hand` | Client → Server | Raise/lower hand |
| `hand-raised` | Server → Client | Hand state update |

---

## Gmail OTP Setup

1. Go to [Google Account](https://myaccount.google.com/) → **Security**
2. Enable **2-Step Verification**
3. Go to **App Passwords** → Select app: Mail → Generate
4. Copy the 16-character password
5. Add to `backend/.env`:

```env
EMAIL_USER=youremail@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx
```

Without this, OTP emails won't send but everything else works fine. Users can still use the platform — they just won't be able to verify their email (which gates meeting scheduling).

---

## Responsive Design

The entire frontend uses a fluid responsive system built with CSS `clamp()`:

- **No fixed pixel sizes** anywhere in the UI
- All font sizes: `clamp(min, vw, max)`
- All spacing: CSS custom properties with clamp
- All grids: `auto-fill minmax(clamp(...), 1fr)`
- Breakpoints: 1280 / 1024 / 768 / 640 / 480 / 380px
- Mobile hamburger menu with slide-in sidebar overlay
- VideoCall controls collapse on mobile
- Modals become bottom sheets on small screens

---

## Environment Variables

### Backend (`backend/.env`)

```env
MONGO_URI=            # Required — MongoDB connection string
JWT_SECRET=           # Required — any long random string
PORT=5000             # Optional — defaults to 5000
CLIENT_URL=http://localhost:5173   # Frontend URL for CORS
EMAIL_USER=           # Optional — Gmail for OTP
EMAIL_PASS=           # Optional — Gmail App Password
```

### Frontend (`frontend/.env`)

```env
VITE_BACKEND_URL=http://localhost:5000   # Backend URL
```

---

## Seeded Demo Data

Running `node utils/seed.js` creates:

- **10 users** — 5 investors, 5 entrepreneurs (all email verified)
- **15 meetings** — mix of upcoming accepted, pending, and past completed
- **10 documents** — pitch decks, NDAs (some signed), term sheets, financials
- **25 transactions** — deposits, transfers between investors and entrepreneurs, withdrawals
- **18 feed posts** — funding asks with amounts, milestones, updates, investor thesis posts
- **Comments and likes** — realistic interactions between users on key posts

---

## Known Limitations

- Video calls require both users to be on the same network or use a TURN server for NAT traversal across different networks
- File uploads are stored locally in `backend/uploads/` — use cloud storage (S3, Cloudinary) for production
- Payments are sandbox only — no real payment processing
- OTP emails require Gmail App Password setup

---

## License

MIT — free to use, modify, and deploy.

---

*Built with React, Node.js, MongoDB, Socket.IO, and WebRTC.*