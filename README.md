# 💬 ChatSphere — Real-Time Chat & Collaboration App

A production-ready, full-stack real-time chat application built with **React**, **Node.js**, **MongoDB**, **Socket.io**, and **JWT authentication**.

---

## 🗂️ Folder Structure

```
chatsphere/
├── package.json                  ← Root scripts (run both apps together)
├── .gitignore
│
├── server/                       ← Node.js + Express backend
│   ├── index.js                  ← App entry point
│   ├── package.json
│   ├── .env.example
│   ├── uploads/                  ← Stored file uploads
│   ├── config/
│   │   ├── db.js                 ← MongoDB connection
│   │   └── socket.js             ← All Socket.io event handlers
│   ├── middleware/
│   │   ├── authMiddleware.js     ← JWT protect middleware
│   │   └── uploadMiddleware.js   ← Multer file upload config
│   ├── models/
│   │   ├── User.js               ← User schema (bcrypt hashing)
│   │   ├── Message.js            ← Message schema
│   │   └── Room.js               ← Group room schema
│   ├── controllers/
│   │   ├── authController.js     ← Register, login, getMe
│   │   ├── userController.js     ← Get users, search
│   │   ├── messageController.js  ← Fetch private/room messages
│   │   └── roomController.js     ← Create, join, leave rooms
│   └── routes/
│       ├── authRoutes.js
│       ├── userRoutes.js
│       ├── messageRoutes.js
│       ├── roomRoutes.js
│       └── uploadRoutes.js
│
└── client/                       ← React frontend
    ├── package.json
    ├── .env.example
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js                ← Root component + routing
        ├── App.css               ← Global styles (dark glass theme)
        ├── index.js              ← React entry point
        ├── context/
        │   ├── AuthContext.js    ← Auth state + login/register/logout
        │   └── ChatContext.js    ← Messages, socket events, notifications
        ├── utils/
        │   ├── api.js            ← Axios instance with JWT interceptor
        │   └── socket.js         ← Socket.io client singleton
        └── components/
            ├── Auth/
            │   ├── AuthPage.js   ← Auth page wrapper
            │   ├── Login.js      ← Login form
            │   └── Register.js   ← Register form
            ├── Sidebar/
            │   └── Sidebar.js    ← User list, search, rooms
            ├── Chat/
            │   ├── ChatWindow.js ← Message list + header
            │   ├── MessageBubble.js ← Single message bubble
            │   └── MessageInput.js  ← Text input + file upload
            └── UI/
                ├── Avatar.js        ← Colored avatar + online dot
                └── Notifications.js ← Toast notification system
```

---

## ✅ Features Implemented

| Feature | Status |
|---|---|
| JWT Authentication (register/login) | ✅ |
| Password hashing with bcrypt | ✅ |
| Protected API routes middleware | ✅ |
| User search by username | ✅ |
| Real-time private messaging (Socket.io) | ✅ |
| Group chat rooms (create/join/leave) | ✅ |
| Message persistence (MongoDB) | ✅ |
| Load previous messages on chat open | ✅ |
| Online/offline user tracking | ✅ |
| Typing indicators | ✅ |
| File & image sharing (upload + preview) | ✅ |
| Unread message badge counts | ✅ |
| Toast notifications for new messages | ✅ |
| Responsive UI (mobile + desktop) | ✅ |
| Environment variables | ✅ |
| Production-ready error handling | ✅ |

---

## 🛠️ Prerequisites

Make sure you have these installed:

- **Node.js** v18+ → https://nodejs.org
- **MongoDB** (local) OR a **MongoDB Atlas** free cluster → https://www.mongodb.com/atlas
- **npm** v9+

---

## ⚡ Installation & Setup

### Step 1 — Clone / Download the project

```bash
# If using git:
git clone https://github.com/yourname/chatsphere.git
cd chatsphere

# Or just cd into the downloaded folder:
cd chatsphere
```

### Step 2 — Set up Server environment variables

```bash
cd server
cp .env.example .env
```

Open `server/.env` and fill in:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/chatapp
# OR for MongoDB Atlas:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/chatapp

JWT_SECRET=pick_any_long_random_string_here_abc123xyz
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

### Step 3 — Set up Client environment variables

```bash
cd ../client
cp .env.example .env
```

Open `client/.env`:

```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000
```

### Step 4 — Install all dependencies

From the **root** folder:

```bash
cd ..  # make sure you're in chatsphere/
npm install         # installs concurrently
cd server && npm install
cd ../client && npm install
```

---

## ▶️ Running the Application

### Option A — Run both together (recommended)

From the **root** folder:

```bash
npm run dev
```

This starts:
- Backend on `http://localhost:5000`
- Frontend on `http://localhost:3000`

### Option B — Run separately

**Terminal 1 (backend):**
```bash
cd server
npm run dev
```

**Terminal 2 (frontend):**
```bash
cd client
npm start
```

Then open `http://localhost:3000` in your browser.

---

## 📡 API Reference

### Auth Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login + get token | Public |
| GET | `/api/auth/me` | Get current user | 🔒 JWT |

### User Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/users` | Get all users | 🔒 JWT |
| GET | `/api/users/search?q=name` | Search users | 🔒 JWT |

### Message Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/messages/:userId` | Get private messages | 🔒 JWT |
| GET | `/api/messages/room/:roomName` | Get room messages | 🔒 JWT |
| GET | `/api/messages/unread/count` | Get unread counts | 🔒 JWT |

### Room Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/rooms` | Get all rooms | 🔒 JWT |
| POST | `/api/rooms` | Create new room | 🔒 JWT |
| POST | `/api/rooms/:id/join` | Join a room | 🔒 JWT |
| POST | `/api/rooms/:id/leave` | Leave a room | 🔒 JWT |

### Upload Route

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/upload` | Upload file (multipart) | 🔒 JWT |

---

## 🔌 Socket.io Events

### Client → Server (emit)

| Event | Payload | Description |
|---|---|---|
| `user:online` | `userId` | Announce user is online |
| `message:private` | `{ senderId, receiverId, message, fileUrl?, fileType?, fileName? }` | Send private message |
| `message:room` | `{ senderId, roomName, message, fileUrl?, fileType?, fileName? }` | Send group message |
| `room:join` | `roomName` | Join a socket room |
| `room:leave` | `roomName` | Leave a socket room |
| `typing:start` | `{ senderId, receiverId }` | Typing started |
| `typing:stop` | `{ senderId, receiverId }` | Typing stopped |

### Server → Client (on)

| Event | Payload | Description |
|---|---|---|
| `users:online` | `[userId, ...]` | Updated online user list |
| `message:receive` | `MessageObject` | Incoming private message |
| `message:room:receive` | `MessageObject` | Incoming room message |
| `typing:start` | `{ senderId }` | Partner started typing |
| `typing:stop` | `{ senderId }` | Partner stopped typing |
| `room:userJoined` | `{ userId, roomName }` | User joined the room |
| `room:userLeft` | `{ userId, roomName }` | User left the room |

---

## 🚀 Deployment

### Backend → Render (Free Tier)

1. Push your code to GitHub

2. Go to https://render.com → **New Web Service**

3. Connect your GitHub repo

4. Configure:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `node index.js`

5. Add Environment Variables in Render dashboard:
   ```
   PORT=5000
   MONGO_URI=<your_atlas_connection_string>
   JWT_SECRET=<your_secret>
   CLIENT_URL=<your_netlify_url>
   NODE_ENV=production
   ```

6. Deploy! Your backend URL will be: `https://your-app.onrender.com`

---

### Frontend → Vercel (Free Tier)

1. Go to https://vercel.com → **New Project**

2. Import your GitHub repo

3. Configure:
   - **Root Directory:** `client`
   - **Framework:** Create React App
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`

4. Add Environment Variables in Vercel dashboard:
   ```
   REACT_APP_API_URL=https://your-app.onrender.com
   REACT_APP_SOCKET_URL=https://your-app.onrender.com
   ```

5. Deploy! Your frontend will be live at `https://your-app.vercel.app`

---

### Alternative: Backend → Railway

1. Go to https://railway.app → **New Project** → **Deploy from GitHub Repo**

2. Select your repo, set root to `server`

3. Add the same environment variables as above

4. Railway auto-detects Node.js and deploys

---

## 🛡️ Security Notes

- Passwords are **never stored in plain text** — bcrypt hashes them before saving
- JWT tokens expire after **7 days** — users must re-login
- The `protect` middleware **validates every protected API call**
- File uploads are **validated by type and size** (10MB max)
- CORS is configured to **only allow your frontend origin**
- Always use a **strong, random JWT_SECRET** in production (32+ characters)

---

## 🧪 Testing the App

1. Open `http://localhost:3000`
2. Register two accounts in **two different browser tabs** (or use Incognito)
3. Log in with both accounts
4. Select the other user from the sidebar → start chatting!
5. Watch messages appear **instantly** in real-time
6. Try creating a Room and join it from both accounts
7. Test file upload by clicking the 📎 icon

---

## 📦 Tech Stack Summary

| Layer | Technology |
|---|---|
| Frontend | React 18, Context API, CSS3 |
| Backend | Node.js, Express 4 |
| Database | MongoDB + Mongoose |
| Real-time | Socket.io 4 |
| Auth | JWT + bcrypt |
| File upload | Multer |
| HTTP client | Axios |
| Dev tooling | Nodemon, Concurrently |

---

*Built with ❤️ — Resume-ready, production-grade, fully commented.*
