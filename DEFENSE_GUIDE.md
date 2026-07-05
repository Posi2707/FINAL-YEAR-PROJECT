# 🎓 Dominion University - Hostel Management Portal
## Defense & Live Presentation Guide (DU0489)

This guide is designed to help you ace your final year project defense on Tuesday. It contains step-by-step instructions for a perfect live demo, explanations of the database architecture, and answers to common examiner questions.

---

## 🛠️ Step 1: Pre-Demo Setup (One-Click)

Before the examiners sit down:
1. Open the application in your browser: `http://localhost:5173/`
2. Scroll to the bottom of the Login Page to the **Presentation & Demo Tools** card.
3. Click the button: **"Reset & Seed Demo Database"**. 
   - *What this does*: It wipes previous test data and populates Firestore with clean, highly realistic university data: 4 hostels, 12 rooms, 3 mock students, existing room allocations, 4 complaints, and 5 days of attendance history. It also registers the auth credentials in Firebase Auth.
4. You are now ready to show a fully functioning, beautiful system!

---

## 🔑 Step 2: Live Demo Script (The Perfect Flow)

 Examiners want to see role-based access control (RBAC) in action. Follow this sequence:

### 1. The Student Flow (Apply & Complain)
- **Login**: Click **"Student"** in the quick login panel (logs in as `student@dominion.edu.ng` / `password123`).
- **Show Dashboard**: Show the beautiful graphs (Attendance and Complaints), notifications count, and the active booking banner showing that Olamiposi's room booking has been approved.
- **Submit Complaint**: 
  1. Go to **Submit Complaint** in the sidebar.
  2. Choose **Carpentry**, enter a subject like *"Wardrobe hinge broken"*, and submit.
  3. Go to **My Complaints** to show it listed as **Pending**.
- **Log Out**: Click the red **Log out** button in the sidebar.

### 2. The Warden Flow (Approve & Manage)
- **Login**: Click **"Warden"** in the quick login panel (logs in as `warden@dominion.edu.ng` / `password123`).
- **Show Dashboard**: Explain the metrics (Pending bookings, Open complaints) and the pie charts showing room occupancy.
- **Approve Booking Request**:
  1. Go to **Booking Requests**.
  2. You will see a pending request from *Chidi Okafor* for Room 101 in Legacy Hall.
  3. Click **Approve**. (Explain that this marks the room as occupied in Firestore).
- **Resolve Complaint**:
  1. Go to **Complaints**.
  2. You will see the new complaint you submitted in the Student Flow.
  3. Change status from **Pending** to **In Progress**, then to **Resolved**.
- **Mark Attendance**:
  1. Go to **Attendance**.
  2. Select the hostel/room and mark check-in for students (Present/Absent).
- **Log Out**.

### 3. The Admin Flow (Global Oversight & Creation)
- **Login**: Click **"Admin"** in the quick login panel (logs in as `admin@dominion.edu.ng` / `password123`).
- **Global Overview**: Point out the global statistics card (Total Students, Available Rooms, Open Complaints, etc.). Show the system-wide charts.
- **Add Hostel / Room**:
  1. Go to **Manage Hostels**. Show the list. Click **Add Hostel** and add a mock hostel (e.g. *"Faith Hall"*).
  2. Go to **Manage Rooms** (via Warden/Admin options) and add a room to a hostel.
- **All Students**: Go to **All Students** and type "Adewale" in the search bar. Click the row to expand. Point out how the system fetches and aggregates their bookings, attendance rates, and complaints dynamically.

---

## 🗄️ Step 3: Database & Code Architecture (Examiner Q&A)

Examiners love asking technical questions about database design and routing. Use these answers:

### Q1: "How did you design your database?"
> *"I used **Google Cloud Firestore**, a NoSQL document database. Data is organized into collections. Since Firestore is a NoSQL database, it allows us to store nested objects and scale easily without complex relational tables."*

#### Firestore Collections Schema:
* **`students`**: Stores student profiles (UID, Name, Matric Number, Course, Phone, etc.).
* **`staff`**: Stores warden and admin profiles (UID, Name, Role).
* **`hostels`**: Stores hostels (Name, Type: Male/Female, Address, Capacity).
* **`rooms`**: Stores individual rooms (Room Number, Hostel ID, Room Type: Single/Double/Triple, Price, Availability Status).
* **`bookings`**: Tracks requests submitted by students (Student UID, Room ID, Status: Pending/Approved/Declined).
* **`allocations`**: Tracks active room assignments.
* **`complaints`**: Tracks student maintenance complaints (Student UID, Category, Subject, Status, Timestamps).
* **`attendance`**: Daily check-in history logs for students (Date, Student UID, Status: Present/Absent).

### Q2: "How is Role-Based Access Control (RBAC) enforced?"
> *"RBAC is enforced in two layers: front-end routing and database rules."*
> 1. **React Router Protection**: I implemented a custom `ProtectedRoute.jsx` component that wraps the dashboard routes. It checks the user's role stored in their Firestore document (`student`, `warden`, or `admin`). If a student attempts to type `/admin` in the URL, the route blocker redirects them back to `/student`.
> 2. **Firestore Security Rules**: Rules are written in Firebase to restrict write operations. Only authenticated wardens and admins can modify room states or bookings, while students can only read rooms and write to their own complaints.

### Q3: "What happens if a user signs in but their profile is deleted or not fully created?"
> *"The application has a built-in **self-healing routing redirect** in `App.jsx`. If a user is successfully logged in through Firebase Auth but has no matching document in Firestore, they are redirected to a profile recovery page which guides them to re-register rather than showing a broken white screen."*

### Q4: "Why did you choose Vite over Create React App?"
> *"Vite uses native ES modules which makes hot module replacement (HMR) virtually instant during development. For production, Vite uses Rollup, which generates highly optimized static assets (chunks) for faster page loads."*

---

## 🎨 Step 4: Styling & UI Details
* **Color Palette**: Royal Blue (`#1B3A6B`) as primary to represent academic authority and stability, and Gold (`#C9A034`) as accents, matching the official identity of **Dominion University**.
* **Iconography**: Clean, sharp SVG elements imported through `lucide-react` for premium responsiveness.
* **Typography**: Professional font pairing (`Playfair Display` for bold serif headers, and `Inter` for highly readable body copy).

---
**DU ICT Directorate · Raising Generational Leaders**
