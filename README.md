# 🌍 PING MEE - Real Time Social Application and Learning Platform

A modern social application that connects people worldwide for language exchange and cultural learning. Meet new friends, practice languages, and engage in meaningful conversations through text, and video calls.

## ✨ Features

### 🤝 Social Networking
- **Friend System**: Send, accept, decline and cancel friend requests; remove friends
- **User Discovery**: Recommended users, best language-exchange partners first
- **Profile Management**: Profiles with language preferences, bio and location

### 🌐 Language Learning
- **Language Exchange**: Match with native speakers of your target language
- **Native & Learning Languages**: Set your native language and the language you want to learn
- **Cultural Exchange**: Learn about different cultures through conversations

### 💬 Real-time Communication
- **Text Messaging**: Powered by Stream Chat
- **Video Calls**: High-quality video calling with Stream.io
- **Screen Sharing**: Share your screen during calls
- **Call Recording**: Available through Stream's call controls when recording is enabled in your Stream dashboard
- **Friends only**: Chats and calls are only opened between friends (checked by the server)

### 🎨 User Experience
- **Three themes**: Ghost (dark forest, default), Mist (light) and Midnight
- **Pingy**: an animated ghost mascot that follows your cursor
- **Command menu**: press Ctrl/Cmd+K to chat with a friend, jump to a page or switch theme
- **Motion**: page transitions, scroll reveals and smooth scrolling, all off when your system asks for reduced motion
- **Responsive Design**: Works on desktop, with a bottom dock on phones
- **Notifications**: Incoming friend requests and accepted requests

## 🛠️ Tech Stack

### Frontend
- **React 19** - Modern React with latest features
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **DaisyUI** - Component library with custom themes
- **Motion** - Animations
- **Lenis** - Smooth scrolling
- **React Router v7** - Client-side routing
- **TanStack Query** - Server state management
- **Zustand** - Lightweight state management
- **Stream Chat React** - Chat UI components
- **Stream Video React SDK** - Video calling components
- **Lucide React** - Beautiful icons
- **React Hot Toast** - Elegant notifications
- **Axios** - HTTP client

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Stream Chat** - Real-time messaging backend
- **CORS** - Cross-origin resource sharing
- **Cookie Parser** - Cookie handling middleware


## 📁 Project Structure

```
PINGME/
├── backend/
│   ├── src/
│   │   ├── controllers/          
│   │   │   ├── auth.controllers.js
│   │   │   ├── chat.controllers.js
│   │   │   └── user.controllers.js
│   │   ├── lib/                  
│   │   │   ├── database.js
│   │   │   └── stream.js
│   │   ├── middlewares/          
│   │   │   └── auth.middleware.js
│   │   ├── models/              
│   │   │   ├── FriendRequest.model.js
│   │   │   └── User.model.js
│   │   ├── routes/               
│   │   │   ├── auth.route.js
│   │   │   ├── chat.route.js
│   │   │   └── user.route.js
│   │   └── server.js             # Entry point
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/           
│   │   ├── constants/            
│   │   ├── hooks/                # Custom React hooks
│   │   ├── lib/                  
│   │   ├── pages/                
│   │   │   ├── CallPage.jsx
│   │   │   ├── ChatPage.jsx
│   │   │   ├── FriendsPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── NotificationsPage.jsx
│   │   │   ├── OnboardingPage.jsx
│   │   │   └── SignUpPage.jsx
│   │   ├── store/                # State management
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB database
- Stream.io account (for chat and video features)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/SHISHIR1507/PingMee-Real-time-Social-Application
   cd pingme
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Setup**

   **Backend (.env)**
   ```env
   PORT=5005
   MONGO_DB_URI=your_mongodb_connection_string
   STREAM_API_KEY=your_stream_api_key
   STREAM_API_SECRET=your_stream_api_secret
   JWT_SECRET=your_jwt_secret_key
   CLIENT_URL=http://localhost:5173   # frontend origin allowed by CORS
   AUTH_RATE_LIMIT=20                 # login/signup attempts per IP per 15 minutes
   ```
   Sessions last 7 days. See `backend/.env.example`.

   **Frontend (.env)**
   ```env
   VITE_STREAM_API_KEY=your_stream_api_key
   VITE_API_URL=http://localhost:5005/api
   ```

   **Stream dashboard:** chat channels are created by the server, so you can turn
   off channel creation for the `user` role on the `messaging` channel type to make
   sure clients cannot open chats with non-friends directly.

5. **Start the Application**

   **Backend**
   ```bash
   cd backend
   npm run dev
   ```

   **Frontend** (in a new terminal)
   ```bash
   cd frontend
   npm run dev
   ```

6. **Access the Application**
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5005`

   In production, start the backend with `npm start`.

### Running the tests

```bash
cd backend && npm test    # API tests against an in-memory MongoDB
cd frontend && npm test   # component tests (Vitest + Testing Library)
```

## ☁️ Deployment

The frontend goes on **Vercel** and the backend on **Render**. Vercel forwards every `/api` request to Render (see `frontend/vercel.json`), so the browser only talks to one site and the `sameSite=strict` login cookie keeps working.

### 1. Backend on Render
1. In Render, choose **New → Blueprint** and pick this repository. It reads `render.yaml` and creates a web service called `pingmee-api`.
2. Fill in the secrets it asks for: `MONGO_DB_URI`, `STREAM_API_KEY`, `STREAM_API_SECRET`, and `CLIENT_URL` (your Vercel URL, e.g. `https://pingmee.vercel.app`). `JWT_SECRET` is generated for you.
3. In MongoDB Atlas → Network Access, allow connections from Render (Render lists its outbound IPs on the service's **Connect** tab; `0.0.0.0/0` also works).
4. Check `https://<your-service>.onrender.com/api/health` returns `{"status":"ok"}`.

If Render gives the service a different URL than `https://pingmee-api.onrender.com`, change the destination in `frontend/vercel.json` to match.

### 2. Frontend on Vercel
1. Import the repository and set **Root Directory** to `frontend` (Vercel detects Vite).
2. Add environment variables: `VITE_STREAM_API_KEY` and `VITE_API_URL=/api`.
3. Deploy, then set the Render service's `CLIENT_URL` to the final Vercel URL if it changed.

### 3. Stream dashboard
Turn off client-side channel and call creation for the `user` role, so chats and calls can only be opened through the server's friends-only checks.

### Notes
- `TRUST_PROXY` tells the backend how many proxies sit in front of it, so rate limiting sees each visitor's real address. Use `2` for Vercel → Render (the default in `render.yaml`), `1` if the frontend talks to Render directly, and leave it unset locally.
- Render's free plan sleeps after about 15 minutes without traffic; the first request afterwards takes 30–50 seconds.



---

**Built with ❤️ for connecting people across languages and cultures**