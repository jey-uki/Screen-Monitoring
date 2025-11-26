# Setup Guide

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up PostgreSQL database**:
   - Create a database named `screen_monitoring` (or your preferred name)
   - Update `DATABASE_URL` in `.env.local`

3. **Configure environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` with your database credentials and JWT secret.

4. **Initialize database**:
   ```bash
   npm run db:push
   ```

5. **Start the development server**:
   
   For WebSocket support (recommended):
   ```bash
   node server.js
   ```
   
   Or standard Next.js:
   ```bash
   npm run dev
   ```

6. **Access the application**:
   - Open http://localhost:3000
   - Register as a lecturer or student
   - Start using the system!

## Testing the System

### Test Scenario 1: Basic Flow

1. **Register as Lecturer**:
   - Go to http://localhost:3000
   - Click "Register"
   - Enter email: `lecturer@test.com`
   - Enter password: `password123`
   - Select role: "Lecturer"
   - Click "Register"

2. **Create a Session**:
   - After login, click "Create New Session"
   - Enter session name: "Test Session"
   - Click "Create"
   - You'll be redirected to the session page

3. **Register as Student** (in a new browser/incognito window):
   - Go to http://localhost:3000
   - Click "Register"
   - Enter email: `student@test.com`
   - Enter password: `password123`
   - Select role: "Student"
   - Click "Register"

4. **Join Session as Student**:
   - You'll see the "Test Session" in the list
   - Click "Join Session"
   - Click "I Consent to Screen Sharing"
   - Select share type (Screen or Tab)
   - Click "Start Sharing Screen"
   - Allow browser permissions when prompted

5. **View Student Screen as Lecturer**:
   - Go back to the lecturer dashboard
   - You should see the student's screen in the grid view
   - Click on it to view in full size

### Test Scenario 2: Multiple Students

1. Register multiple students
2. Have them all join the same session
3. Verify the lecturer can see all screens in the grid

### Test Scenario 3: Consent Management

1. Student joins session and gives consent
2. Student starts sharing
3. Student revokes consent
4. Verify the stream stops and student is removed from lecturer view

## Troubleshooting

### Database Connection Issues

- Verify PostgreSQL is running
- Check DATABASE_URL format: `postgresql://user:password@host:port/database`
- Ensure database exists

### WebRTC Not Working

- Ensure you're using HTTPS in production (or localhost for development)
- Check browser console for errors
- Verify STUN server is accessible
- For production, configure TURN server for NAT traversal

### WebSocket Connection Issues

- Ensure you're running `node server.js` (not just `npm run dev`)
- Check that Socket.io is properly installed
- Verify port 3000 is not in use by another application

### Authentication Issues

- Clear browser localStorage if tokens are corrupted
- Verify JWT_SECRET is set in environment variables
- Check that middleware is properly configured

## Production Deployment Checklist

- [ ] Set strong JWT_SECRET
- [ ] Configure production database with connection pooling
- [ ] Set up HTTPS/WSS
- [ ] Configure TURN server for WebRTC
- [ ] Set proper CORS policies
- [ ] Enable database backups
- [ ] Set up monitoring and logging
- [ ] Configure environment-specific variables
- [ ] Test with multiple concurrent users
- [ ] Review security settings
- [ ] Set up error tracking (e.g., Sentry)

## Common Issues

### "Module not found" errors
Run `npm install` again to ensure all dependencies are installed.

### "Database schema not found"
Run `npm run db:push` to create the database tables.

### "WebSocket connection failed"
Make sure you're running `node server.js` instead of `npm run dev` for WebSocket support.

### "Permission denied" for screen sharing
This is a browser security feature. Users must explicitly allow screen sharing when prompted.

