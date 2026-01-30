# Quick Start Guide

## 🚀 Running the Application

### Step 1: Start the Backend
```bash
cd server
npm install
npm start
```
✅ Backend will run on `http://localhost:5000`

### Step 2: Start the Frontend (in a new terminal)
```bash
cd civic-issue-portal
npm install
npm start
```
✅ Frontend will run on `http://localhost:3000`

## 🧪 Testing the Application

### 1. Create an Account
- Go to `http://localhost:3000`
- Click "Sign Up"
- Enter email, password (min 6 chars), and select role:
  - **User**: Can report and track complaints
  - **Admin**: Can access admin dashboard

### 2. Report an Issue (as User)
- Navigate to `/report`
- Fill in:
  - Issue Category (required)
  - Description (min 15 chars)
  - Location (required)
  - **Image Upload (MANDATORY)** - No submission without image!
- Click "Submit Complaint"
- Copy the Complaint ID shown

### 3. Track Complaint (as User)
- Navigate to `/track`
- Enter the Complaint ID
- View status timeline and updates

### 4. Admin Dashboard (as Admin)
- Login with admin role
- Navigate to `/admin`
- View all complaints
- Filter by category, urgency, status
- Update status, mark as valid/invalid
- Escalate high-urgency issues
- View analytics

### 5. Architecture Page
- Navigate to `/architecture`
- View system flow diagram
- Use as presentation slide for judges

## 🎯 Test Scenarios

### High Urgency Complaint
```
Category: Sanitation
Description: "Sewage overflow near Main Street. Emergency situation, water overflowing onto road."
Location: "Main Street, Block 5"
Image: [Upload any image]
```
Expected: Category = Sanitation, Urgency = High

### Clustered Complaints
Submit multiple complaints with:
- Same category (e.g., "Sanitation")
- Similar location keywords (e.g., "Main Street")
Expected: Same clusterId assigned

### Status Updates
1. Admin marks complaint as "In Progress"
2. Admin marks as "Completed"
3. Check timeline in Track page

## 🔍 Key Features to Demo

1. **Mandatory Image Upload**: Try submitting without image → Error shown
2. **AI Classification**: Submit complaint → See category + urgency auto-assigned
3. **Clustering**: Submit similar complaints → See same clusterId
4. **Timeline**: Track complaint → See status updates with timestamps
5. **Admin Filters**: Filter by urgency/category → See filtered list
6. **Analytics**: Click "Show Analytics" → See charts

## 📝 Sample Test Data

### Complaint 1
- Category: Sanitation
- Description: "Garbage not collected for 3 days. Area smells bad and attracts pests."
- Location: "Park Street, Area A"
- Urgency: Medium

### Complaint 2
- Category: Water Supply
- Description: "Water leakage from pipeline near building. Urgent repair needed."
- Location: "Building 5, Sector 2"
- Urgency: High

### Complaint 3
- Category: Streetlight
- Description: "Streetlight not working on Main Road. Area is very dark at night."
- Location: "Main Road, Block 3"
- Urgency: Low

## 🎨 Theme Verification

Check that all pages use:
- Primary Green (#1B5E20) for headers and buttons
- Accent Blue (#0288D1) for links and highlights
- Clean white cards with rounded corners
- Consistent spacing and typography

## ✅ Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] Can create account (User/Admin)
- [ ] Can login
- [ ] Can report issue (with mandatory image)
- [ ] Can track complaint by ID
- [ ] Admin can see all complaints
- [ ] Admin can filter complaints
- [ ] Admin can update status
- [ ] Analytics dashboard works
- [ ] Architecture page displays correctly

---

Happy testing! 🎉

