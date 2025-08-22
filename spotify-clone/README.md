# Spotify Clone - Full Stack Music Streaming Platform

A complete full-stack music streaming application built with the MERN stack (MongoDB, Express.js, React, Node.js). This project includes user authentication, song upload functionality, playlists, music player, and responsive design.

## 🎵 Features

### Core Features
- **User Authentication**: Secure registration and login with JWT tokens
- **Music Upload**: Upload and manage your own music files
- **Music Player**: Full-featured audio player with controls
- **Playlists**: Create and manage custom playlists
- **Search**: Advanced search for songs, artists, and playlists
- **User Profiles**: Personal profile pages with stats
- **Responsive Design**: Works perfectly on desktop and mobile

### Additional Features
- **Like/Unlike Songs**: Save your favorite tracks
- **Recently Played**: Track your listening history
- **Follow System**: Follow other users and artists
- **Genre-based Filtering**: Organize music by genres
- **File Upload with Validation**: Secure file handling
- **Real-time Music Controls**: Play, pause, skip, shuffle, repeat
- **Progress Tracking**: Visual progress bars and time display

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File upload handling
- **Cors** - Cross-origin resource sharing

### Frontend
- **React** - UI library
- **React Router** - Client-side routing
- **Context API** - State management
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **Lucide React** - Icons

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (version 14 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas account)
- **Git**

## 🚀 Installation & Setup

### Step 1: Clone the Repository
```bash
git clone <your-repository-url>
cd spotify-clone
```

### Step 2: Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install backend dependencies:
```bash
npm install
```

3. Create environment variables file:
```bash
# Create .env file in the backend directory
touch .env
```

4. Add the following environment variables to `.env`:
```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/spotify_clone
# For MongoDB Atlas, use: mongodb+srv://username:password@cluster.mongodb.net/spotify_clone

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random

# Server Configuration
PORT=5000
NODE_ENV=development

# File Upload Configuration
UPLOAD_PATH=uploads/
MAX_FILE_SIZE=10485760
```

5. Create uploads directory:
```bash
mkdir uploads
mkdir uploads/songs
mkdir uploads/covers
```

6. Start the backend server:
```bash
npm start
```
The backend server will run on `http://localhost:5000`

### Step 3: Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
```bash
cd frontend
```

2. Install frontend dependencies:
```bash
npm install
```

3. Create environment variables file:
```bash
# Create .env file in the frontend directory
touch .env
```

4. Add the following environment variables to `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

5. Start the frontend development server:
```bash
npm run dev
```
The frontend will run on `http://localhost:3000`

## 📱 Usage Guide

### Getting Started

1. **Registration**: Create a new account with your email and password
2. **Login**: Sign in with your credentials
3. **Explore**: Browse the home page for popular and recent music
4. **Upload Music**: Use the upload page to add your own songs
5. **Create Playlists**: Organize your favorite songs into playlists
6. **Search**: Find songs, artists, and playlists using the search feature

### Demo Credentials
For quick testing, you can use these demo credentials:
- **Email**: demo@example.com
- **Password**: demo123

### File Upload Guidelines
- **Supported formats**: MP3, WAV, M4A
- **Maximum file size**: 10MB
- **Required fields**: Song title, artist name, genre
- **Optional fields**: Album, lyrics, tags

## 🏗️ Project Structure

```
spotify-clone/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── songController.js    # Song management
│   │   └── playlistController.js # Playlist operations
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   ├── upload.js            # File upload handling
│   │   └── validation.js        # Input validation
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Song.js              # Song schema
│   │   └── Playlist.js          # Playlist schema
│   ├── routes/
│   │   ├── auth.js              # Auth routes
│   │   ├── songs.js             # Song routes
│   │   └── playlists.js         # Playlist routes
│   ├── uploads/                 # Uploaded files storage
│   ├── .env                     # Environment variables
│   ├── package.json
│   └── server.js                # Main server file
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   │   ├── Layout.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── TopBar.jsx
│   │   │   ├── MusicPlayer.jsx
│   │   │   └── LoadingSpinner.jsx
│   │   ├── context/             # React Context providers
│   │   │   ├── AuthContext.jsx
│   │   │   └── MusicContext.jsx
│   │   ├── pages/               # Page components
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Search.jsx
│   │   │   ├── Upload.jsx
│   │   │   ├── Library.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Playlist.jsx
│   │   │   └── Artist.jsx
│   │   ├── utils/
│   │   │   └── api.js            # API configuration
│   │   ├── App.jsx              # Main App component
│   │   ├── main.jsx             # React entry point
│   │   └── index.css            # Global styles
│   ├── .env                     # Environment variables
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── index.html
└── README.md
```

## 🎨 Design Features

### Color Scheme
- **Primary**: Spotify Green (#1ed760)
- **Background**: Dark theme with gradients
- **Text**: White and gray variants
- **Accents**: Various colors for different elements

### Responsive Design
- **Mobile-first approach**
- **Collapsible sidebar for mobile**
- **Touch-friendly controls**
- **Optimized layouts for different screen sizes**

### UI Components
- **Custom music player controls**
- **Interactive progress bars**
- **Hover effects and animations**
- **Loading states and spinners**
- **Toast notifications**

## 🔧 Development Tips

### VS Code Setup
1. Install recommended extensions:
   - ES7+ React/Redux/React-Native snippets
   - Tailwind CSS IntelliSense
   - Prettier - Code formatter
   - Auto Rename Tag
   - Bracket Pair Colorizer

2. Configure settings.json:
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "emmet.includeLanguages": {
    "javascript": "javascriptreact"
  }
}
```

### Debugging
- Use browser developer tools for frontend debugging
- Use console.log statements for backend debugging
- Check MongoDB Compass for database inspection
- Monitor network requests in browser DevTools

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt for password security
- **Input Validation**: Server-side validation for all inputs
- **File Upload Security**: File type and size validation
- **CORS Configuration**: Controlled cross-origin access
- **Environment Variables**: Sensitive data protection

## 🚀 Deployment

### Backend Deployment (Heroku/Railway/etc.)
1. Set up environment variables on your hosting platform
2. Configure MongoDB Atlas for production database
3. Update CORS settings for production domain
4. Deploy the backend code

### Frontend Deployment (Vercel/Netlify/etc.)
1. Update API URL in environment variables
2. Build the production version: `npm run build`
3. Deploy the build folder to your hosting platform

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Spotify for design inspiration
- The React community for excellent documentation
- MongoDB for robust database solutions
- All the open-source libraries that made this project possible

## 📞 Support

If you encounter any issues or have questions:
1. Check the troubleshooting section above
2. Review the documentation
3. Create an issue on the repository
4. Contact the development team

## 🔄 Future Enhancements

- Real-time chat features
- Social media integration
- Advanced analytics dashboard
- Mobile app development
- AI-powered music recommendations
- Live streaming capabilities

---

**Built with ❤️ using the MERN Stack**