# Alerting Platform Backend

Express.js backend API for the Alerting & Notification Platform.

## Features

- **User Management**: Admin and regular user roles with team assignments
- **Alert Management**: Create, update, and manage alerts with different visibility levels
- **Notification Delivery**: In-app notifications with reminder system
- **Analytics**: Comprehensive metrics and reporting
- **Reminder System**: Automated recurring notifications using cron jobs

## Tech Stack

- **Framework**: Express.js + Node.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT tokens
- **Scheduling**: node-cron for reminder system
- **Architecture**: Clean separation with services and models

## Setup Instructions

1. **Install Dependencies**
   \`\`\`bash
   cd backend
   npm install
   \`\`\`

2. **Environment Setup**
   - Copy `.env` file and update MongoDB URI if needed
   - Default MongoDB URI: `mongodb://localhost:27017/alerting-platform`

3. **Database Setup**
   - Ensure MongoDB is running locally
   - Run seed script to populate test data:
   \`\`\`bash
   npm run seed
   \`\`\`

4. **Start Development Server**
   \`\`\`bash
   npm run dev
   \`\`\`

   Server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with email (no password for MVP)
- `GET /api/auth/users` - Get all users for switching

### Admin Routes (require admin role)
- `POST /api/admin/alerts` - Create new alert
- `PUT /api/admin/alerts/:id` - Update alert
- `GET /api/admin/alerts` - List alerts with filters
- `GET /api/admin/analytics` - Get analytics data

### User Routes
- `GET /api/user/alerts` - Get user's visible alerts
- `POST /api/user/alerts/:id/read` - Mark alert as read/unread
- `POST /api/user/alerts/:id/snooze` - Snooze alert until end of day
- `GET /api/user/alerts/snoozed` - Get snoozed alerts history

## Test Data

The seed script creates:
- **3 Teams**: Engineering, Marketing, Operations
- **2 Admin Users**: admin1@company.com, admin2@company.com
- **15 Regular Users**: 5 users per team
- **4 Sample Alerts**: Various severities and visibility levels

## Architecture Patterns

- **Strategy Pattern**: Notification channels (extensible for email/SMS)
- **Observer Pattern**: User subscriptions to alerts
- **State Pattern**: Alert and user preference states
- **Clean Separation**: Models, Services, Routes, and Middleware
