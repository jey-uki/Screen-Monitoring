# Student Screen Monitoring System - PRD

## 1. Project Overview
The Student Screen Monitoring System allows lecturers to monitor students' screens during in-class assignments in real-time, similar to a CCTV setup. The system ensures academic integrity while students complete tasks, with explicit consent required before monitoring.

## 2. Goals
- Enable real-time monitoring of students' screens.
- Display multiple student screens in a single dashboard.
- Allow single-view focus on any student screen.
- Log session metadata and user consent.
- Maintain compliance with privacy and consent regulations.

## 3. Target Audience
- Lecturers / Instructors.
- Students completing monitored assignments.

## 4. Features
### 4.1 Student Module
- Accept screen-sharing session request.
- Share full screen or specific browser tab.
- Option to stop sharing at any time.

### 4.2 Lecturer Module
- Dashboard showing all active student screens in a grid.
- Click-to-enlarge any student feed.
- Real-time updates when students join/leave.
- Logs of session start, end, and student consent.

### 4.3 Backend / Admin
- API endpoints for session creation, student consent, and monitoring control.
- PostgreSQL database using Drizzle ORM to store:
  - User information (email, role, consent status)
  - Session metadata (start time, end time, students present)
  - Logs and audit data

### 4.4 Security & Privacy
- Explicit user consent required for all screen shares.
- No hidden or background monitoring.
- Encrypted data transmission.
- GDPR / FERPA compliance considerations.

## 5. Technical Stack
- Frontend: Next.js 16
- Backend: Next.js API Routes
- Database: PostgreSQL + Drizzle ORM
- Real-Time Streaming: WebRTC (with STUN/TURN servers)
- Optional: WebSockets for signaling

## 6. System Architecture
```
[Student Browser] --(WebRTC)--> [Next.js Backend / Signaling Server] --(WebRTC)--> [Lecturer Dashboard Browser]
        |                                   |
   Screen Capture API                   PostgreSQL (Drizzle ORM)
```

## 7. Constraints
- Must obtain explicit consent before screen capture.
- Browser limitations restrict silent monitoring.
- High CPU/bandwidth requirements for multiple streams.
- Network reliability can affect real-time streaming quality.

## 8. Success Metrics
- Successful real-time monitoring with low latency.
- Full student consent obtained for all sessions.
- Accurate logging of all session data.
- Dashboard performance acceptable for 10–50 concurrent students.

## 9. Future Enhancements
- Adaptive streaming for bandwidth optimization.
- Screen recording with consent for audit purposes.
- Alerts if students switch tabs or become idle.
- Integration with LMS platforms.

