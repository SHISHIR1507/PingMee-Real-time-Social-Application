# 🌍 PING MEE - Real Time Social Application and Learning Platform

A modern social application that connects people worldwide for language exchange and cultural learning. Meet new friends, practice languages, and engage in meaningful conversations through text, and video calls.

## ✨ Features

### 🤝 Social Networking
- **Friend System**: Send and manage friend requests
- **User Discovery**: Find recommended users based on language preferences
- **Profile Management**: Customizable profiles with language preferences and bio
- **Location-based Matching**: Connect with people from different regions

### 🌐 Language Learning
- **Language Exchange**: Match with native speakers of your target language
- **Native & Learning Languages**: Set your native language and the language you want to learn
- **Cultural Exchange**: Learn about different cultures through conversations

### 💬 Real-time Communication
- **Text Messaging**: Powered by Stream Chat
- **Video Calls**: High-quality video calling with Stream.io
- **Screen Sharing**: Share your screen during calls
- **Screen Recording**: Record important conversations or lessons

### 🎨 User Experience
- **Multiple Themes**: Dark mode and light mode support
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Modern UI**: Built with Tailwind CSS and DaisyUI
- **Real-time Notifications**: Stay updated with friend requests and messages

## 🛠️ Tech Stack

### Frontend
- **React 19** - Modern React with latest features
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **DaisyUI** - Beautiful component library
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
   JWT_EXPIRATION=7d
   ```

   **Frontend (.env)**
   ```env
   VITE_STREAM_API_KEY=your_stream_api_key
   ```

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



---

**Built with ❤️ for connecting people across languages and cultures**