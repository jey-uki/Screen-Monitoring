# Student Screen Monitoring System

A real-time screen monitoring system for academic assignments, allowing lecturers to monitor students' screens during in-class tasks with explicit consent.

## Features

- **Student Module**: Accept screen-sharing requests, share full screen or browser tab, stop sharing at any time
- **Lecturer Module**: Dashboard with grid view of all active student screens, click to enlarge, real-time updates
- **Backend**: RESTful API with MongoDB database using Mongoose
- **Real-time Communication**: WebRTC for screen sharing with WebSocket signaling
- **Security**: Explicit consent required, encrypted transmission, GDPR/FERPA compliance considerations

## Tech Stack

- **Frontend**: Next.js 16 with React 18
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose
- **Real-time**: WebRTC (with STUN/TURN servers) + Socket.io for signaling
- **Styling**: Tailwind CSS

## Prerequisites

- Node.js 18+ and npm/yarn
- MongoDB database (local or MongoDB Atlas)
- Modern browser with WebRTC support

## Installation

1. **Clone the repository** (or navigate to the project directory)

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` and configure:
   ```env
   MONGODB_URI=mongodb://localhost:27017/screen_monitoring
   # Or for MongoDB Atlas:
   # MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/screen_monitoring
   JWT_SECRET=your-secret-key-change-in-production
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXT_PUBLIC_STUN_SERVER=stun:stun.l.google.com:19302
   ```

4. **Set up the database**:
   - For local MongoDB: Ensure MongoDB is running on your machine
   - For MongoDB Atlas: Create a cluster and get your connection string
   - The database and collections will be created automatically on first use

5. **Run the development server**:
   
   For WebSocket support (recommended):
   ```bash
   node server.js
   ```
   
   Or standard Next.js dev server:
   ```bash
   npm run dev
   ```

6. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### For Lecturers

1. Register/Login as a lecturer
2. Create a new monitoring session
3. Share the session ID with students
4. View all consented students' screens in a grid view
5. Click on any student screen to view it in full size
6. End the session when done

### For Students

1. Register/Login as a student
2. View available active sessions
3. Join a session
4. Provide explicit consent for screen sharing
5. Choose to share full screen or browser tab
6. Start sharing your screen
7. Stop sharing or revoke consent at any time

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Sessions
- `GET /api/sessions` - Get all sessions (filtered by role)
- `POST /api/sessions` - Create a new session (lecturer only)
- `GET /api/sessions/[sessionId]` - Get session details
- `PATCH /api/sessions/[sessionId]` - Update session (end session)
- `POST /api/sessions/[sessionId]/consent` - Update consent status

### WebRTC
- `POST /api/webrtc/offer` - Handle WebRTC offer (signaling via WebSocket recommended)

## Database Schema

- **users**: User accounts (email, role, password hash)
- **sessions**: Monitoring sessions (lecturer, name, start/end time, status)
- **student_consents**: Student consent records (session, student, consent status, timestamps)
- **session_logs**: Audit logs for all session events

## Development

### Database Management

MongoDB with Mongoose automatically handles schema creation. Collections are created automatically when first used.

For database management, you can use:
- **MongoDB Compass**: GUI for local MongoDB
- **MongoDB Atlas**: Web interface for cloud MongoDB
- **MongoDB Shell (mongosh)**: Command-line interface

### Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/                # API routes
│   ├── lecturer/           # Lecturer pages
│   ├── student/            # Student pages
│   └── page.tsx            # Home/login page
├── db/                     # Database models and connection
│   ├── models/             # Mongoose models (User, Session, etc.)
│   └── index.ts            # MongoDB connection
├── hooks/                  # React hooks (useWebRTC)
├── lib/                    # Utilities (auth, API, WebRTC, signaling)
└── server.js               # Custom server with Socket.io
```

## Production Deployment

1. **Set strong JWT_SECRET** in production environment
2. **Configure proper STUN/TURN servers** for WebRTC (especially for NAT traversal)
3. **Set up HTTPS** (required for WebRTC in production)
4. **Configure MongoDB connection** (use MongoDB Atlas for production with connection pooling)
5. **Set up proper CORS** policies
6. **Use environment-specific variables**
7. **Enable database backups**
8. **Set up monitoring and logging**

### Recommended TURN Server

For production, consider using a TURN server service like:
- Twilio STUN/TURN
- Metered TURN
- Custom TURN server (coturn)

## Security Considerations

- All screen sharing requires explicit user consent
- No hidden or background monitoring
- Encrypted data transmission (HTTPS/WSS)
- JWT-based authentication
- Role-based access control
- Audit logging for compliance

## Limitations

- Browser limitations restrict silent monitoring
- High CPU/bandwidth requirements for multiple streams
- Network reliability affects streaming quality
- Requires modern browser with WebRTC support
- STUN/TURN servers needed for NAT traversal

## Future Enhancements

- Adaptive streaming for bandwidth optimization
- Screen recording with consent for audit purposes
- Alerts if students switch tabs or become idle
- Integration with LMS platforms
- Mobile app support
- Advanced analytics and reporting

## License

This project is provided as-is for educational purposes.

## Support

For issues or questions, please refer to the project documentation or create an issue in the repository.

