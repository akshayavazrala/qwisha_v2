# 🎊 Qwisha - Create Magical Surprise Pages

> Turn your love into a link. Create beautiful, personalized surprise pages with photos, letters, animations — and share them via QR code.

---

## ✨ What is Qwisha?

Qwisha was born from a heartfelt moment — a CS student who wanted to do something extraordinary for his mother's birthday. He built a personalized webpage with photos, a letter, balloons, confetti, and a QR code hidden in a greeting card. She cried happy tears when she scanned it.

**Qwisha makes that experience available to everyone.**

---

## 🚀 Features

- **🤖 Qwisha AI** — Describe your surprise in plain text, AI generates the content and suggests templates
- **🎨 4 Beautiful Templates** — Romantic Rose, Celestial Purple, Golden Sunshine, Ocean Dream
- **✏️ Full Editor** — Edit text, colors, fonts, photos, animations in real-time
- **📸 Photo Gallery** — Add up to 10 photos with captions
- **✨ Magic Effects** — Balloons, confetti, sparkles, fireworks, cake, hearts, stars, snow
- **🔗 Instant Link + QR Code** — Share the link or print the QR
- **💌 AI Letter Writer** — Let AI write the perfect letter for you
- **📊 View Counter** — See how many times your surprise was opened

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, React Router, Framer Motion |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| QR Code | `qrcode` library |
| Styling | Custom CSS (no UI library) |
| Fonts | Google Fonts (Playfair Display, DM Sans, Dancing Script) |

---

## 📦 Project Structure

```
qwisha/
├── client/                   # React frontend
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── context/
│       │   └── AuthContext.js      # Auth state management
│       ├── pages/
│       │   ├── LandingPage.js      # Marketing homepage
│       │   ├── AuthPage.js         # Login / Register
│       │   ├── Dashboard.js        # My surprises
│       │   ├── QwishaAI.js         # AI chat → templates flow
│       │   ├── Editor.js           # Full surprise editor
│       │   ├── Preview.js          # Preview + QR share
│       │   └── PublicSurprise.js   # Public surprise viewer
│       ├── App.js
│       └── index.js
│
└── server/                   # Express backend
    ├── controllers/
    │   ├── authController.js
    │   ├── surpriseController.js
    │   ├── publicController.js
    │   └── aiController.js
    ├── models/
    │   ├── User.js
    │   └── Surprise.js
    ├── routes/
    │   ├── auth.js
    │   ├── surprise.js
    │   ├── public.js
    │   └── ai.js
    ├── middleware/
    │   └── auth.js
    ├── index.js
    └── .env.example
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### 1. Clone / Extract the project
```bash
cd qwisha
```

### 2. Install all dependencies
```bash
npm run install-all
```
This installs root, server, and client dependencies together.

### 3. Set up environment variables
```bash
cd server
cp .env.example .env
```
Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/qwisha
JWT_SECRET=your_super_secret_key_here
CLIENT_URL=http://localhost:3000
BASE_URL=http://localhost:5000
```

### 4. Start MongoDB
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (update MONGODB_URI in .env)
```

### 5. Run the application
```bash
# From root directory - runs both server and client
npm run dev
```

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000

---

## 🌐 Deploying to Production

### Frontend (Vercel / Netlify)
```bash
cd client
npm run build
# Deploy the build/ folder
```

### Backend (Railway / Render / Heroku)
- Push the `server/` folder
- Set environment variables
- Update `CLIENT_URL` and `BASE_URL` to production URLs

### Update proxy in `client/package.json`
```json
"proxy": "https://your-backend-url.com"
```

---

## 🎯 How to Use

1. **Sign up** at the homepage
2. Click **"Create with AI"** 
3. **Tell Qwisha AI** what you want (e.g., "Mom's birthday, 5 photos, balloons and confetti, a heartfelt letter")
4. **Fill in details** — name, title, letter, photos, effects
5. **Choose a template** from 4 AI-generated options
6. **Edit** every detail in the full editor
7. **Get your link & QR code**
8. Share via WhatsApp, email, or print the QR and hide it in a card! 🎁

---

## 🔮 Future Roadmap

- [ ] Music/audio integration
- [ ] More templates (20+)
- [ ] Video support
- [ ] Custom domain names (e.g., qwisha.com/for-mom)
- [ ] Social sharing with OG previews
- [ ] Password-protected surprises
- [ ] Scheduled surprise reveal (set a date/time)
- [ ] Analytics dashboard
- [ ] Mobile app (React Native)
- [ ] OpenAI/Gemini integration for smarter AI

---

## 💡 Pro Tips

- **Hide the QR code** inside a greeting card, balloon, or gift box
- **Set a password** (coming soon) so only the recipient can open it
- **Add a music link** for an immersive experience
- **Use the "Cake" effect** for birthdays — it appears as a floating cake in the corner!

---

## 🤝 Contributing

This is a startup idea. Pull requests are welcome!

---

Made with 💕 for all the beautiful moments worth celebrating.
