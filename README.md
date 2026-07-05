# Hostel Management System

A web-based hostel room allocation and management system for Dominion University.

## 🎯 Features

- **Authentication System**: Role-based access (Student, Warden, Admin)
- **Room Allocation**: Digital room allocation and management
- **Attendance Tracking**: Student check-in/check-out system
- **Complaints Management**: Submit and track maintenance issues
- **Dashboard**: Role-specific dashboards for different user types

## 🛠️ Tech Stack

- **Frontend**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Backend**: Firebase (Authentication + Firestore)
- **Routing**: React Router v6

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Firebase account

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication (Email/Password method)
3. Enable Firestore Database
4. Copy your Firebase configuration
5. Update `src/config/firebaseConfig.js` with your credentials

### 3. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 📁 Project Structure

```
src/
├── config/              # Firebase configuration
├── services/            # Business logic & API calls
│   ├── authService.js
│   ├── hostelService.js
│   ├── complaintService.js
│   └── attendanceService.js
├── contexts/            # React contexts
│   └── AuthContext.jsx
├── components/          # Reusable components
│   └── ProtectedRoute.jsx
├── pages/               # Page components
│   ├── Login.jsx
│   ├── Register.jsx
│   └── Dashboard.jsx
├── App.jsx              # Main app with routing
└── index.css            # Global styles
```

## 👥 User Roles

### Student
- View room allocations
- Apply for hostel accommodation
- Report issues/complaints
- View attendance records

### Warden
- Manage student records
- Allocate rooms
- Track attendance
- Handle complaints

### Admin
- Full system access
- Manage hostels and rooms
- Manage staff and students
- View analytics and reports

## 🗄️ Database Collections

- `students` - Student information
- `staff` - Staff/admin information
- `hostels` - Hostel details
- `rooms` - Room inventory
- `allocations` - Room allocations
- `complaints` - Student complaints
- `attendance` - Attendance records

## 📜 Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🎨 Custom Tailwind Classes

- `.btn-primary` - Primary action buttons
- `.btn-secondary` - Secondary action buttons
- `.card` - Card containers
- `.input-field` - Form input fields

## 📝 License

This project is developed as a final year project for Dominion University.

## 👨‍💻 Author

Badiya Olamiposi (DU0489)
