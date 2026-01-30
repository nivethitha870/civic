# Civic Issue Portal

A comprehensive civic issue reporting and tracking system with AI-powered classification, clustering, and MongoDB storage.

## 🎨 Theme: Clean & Green Civic Tech

- **Primary Color**: #1B5E20 (Dark Green)
- **Secondary Color**: #4CAF50 (Green)
- **Accent Color**: #0288D1 (Blue)
- **Background**: #F5F7FA

## ✨ Features

### 🔐 Authentication
- Role-based access (User/Admin)
- Email validation
- Password minimum 6 characters
- Secure localStorage-based session

### 📝 User Dashboard
- **Report Complaint**: Issue reporting with mandatory image upload and geo-tag validation
- **Track Complaint**: Status tracking by Complaint ID with timeline
- **Feedback**: Submit feedback for resolved complaints

### 🤖 AI Classification & Clustering
- Automatic category detection
- Urgency scoring (High/Medium/Low)
- Smart clustering of similar complaints
- Urgency pattern analysis (learns from historical data)

### 👨‍💼 Admin Dashboard
- Table view of all complaints
- Filter by category, urgency, status
- Update status (Approve, Complete, Reject)
- Escalate high-urgency issues
- View clustering analysis

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB running on `mongodb://localhost:27017/`

### Backend Setup

```bash
cd server
npm install
npm start
```

Backend runs on `http://localhost:5000`

### Frontend Setup

```bash
cd civic-issue-portal
npm install
npm start
```

Frontend runs on `http://localhost:3000`

## 📁 Project Structure

```
civic-issue-portal/
├── src/
│   ├── components/
│   │   ├── AppLayout.js       # Main layout with navigation
│   │   └── ProtectedRoute.js  # Route protection
│   ├── pages/
│   │   ├── HomePage.js        # Landing page
│   │   ├── LoginPage.js       # Login
│   │   ├── SignupPage.js      # Signup
│   │   ├── UserDashboard.js   # User dashboard (Report, Track, Feedback)
│   │   └── AdminDashboard.js  # Admin table view
│   ├── services/
│   │   ├── api.js            # Axios configuration
│   │   ├── auth.js           # Authentication service
│   │   └── issues.js         # Complaint API calls
│   └── App.js                # Main app with routes
└── server/
    ├── db.js                 # MongoDB connection
    └── index.js              # Express backend with AI logic
```

## 📊 Status Flow

- **Pending** → 🟡 Pending
- **Approved** → 🔵 In Progress
- **Completed** → 🟢 Resolved
- **Rejected** → 🔴 Rejected

## 🔒 Security Features

- Role-based access control
- Images stored in MongoDB
- Geo-tag validation
- Privacy-first design

## 📝 API Endpoints

- `POST /api/complaints` - Create complaint
- `GET /api/complaints` - List all complaints (admin)
- `GET /api/complaints/:id` - Get complaint by ID
- `PATCH /api/complaints/:id/status` - Update status
- `POST /api/complaints/:id/feedback` - Submit feedback
- `GET /api/clusters` - Get clustering analysis

## 🗄️ Database

MongoDB database: `civic_issue_portal`
Collections:
- `complaints` - Stores all complaint data including images

---

Built with React, Express, MongoDB, and AI-powered classification.
