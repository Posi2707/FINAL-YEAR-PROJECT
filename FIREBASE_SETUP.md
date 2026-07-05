# 🔥 Quick Firebase Setup Checklist

## What You Need to Do Right Now

### 1️⃣ Sign in to Firebase Console
- The browser window is open at: https://console.firebase.google.com/
- Sign in with your Google account

### 2️⃣ Create Your Project
- Click **"Add project"** or **"Create a project"**
- Project name: `dominion-hostel-management`
- Disable Google Analytics (optional)
- Click **"Create project"**

### 3️⃣ Enable Authentication
- Click **"Authentication"** → **"Get started"**
- Click **"Email/Password"** → Toggle **ON** → **"Save"**

### 4️⃣ Enable Firestore
- Click **"Firestore Database"** → **"Create database"**
- Choose **"Start in test mode"** → **"Next"**
- Location: `europe-west` → **"Enable"**

### 5️⃣ Get Your Config (MOST IMPORTANT!)
- Click ⚙️ (gear icon) → **"Project settings"**
- Scroll to **"Your apps"** section
- Click the **Web icon** `</>`
- App nickname: `Hostel Management Web`
- Click **"Register app"**
- **COPY the firebaseConfig object**

### 6️⃣ Update Your Code
Open: `src/config/firebaseConfig.js`

Replace this:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",  // ← Replace these
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

With your actual config from Firebase (it will look like this):
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "dominion-hostel-management.firebaseapp.com",
  projectId: "dominion-hostel-management",
  storageBucket: "dominion-hostel-management.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};
```

### 7️⃣ Test It!
- Save the file
- Go to http://localhost:5173
- Click **"Register here"**
- Create an account
- If it works, you'll see the dashboard! 🎉

---

## ⚠️ Common Mistakes to Avoid

❌ Don't forget to copy the **entire** API key  
❌ Don't add quotes around the values (they're already strings)  
❌ Don't forget the commas between properties  
❌ Make sure to save the file after editing

---

## 📞 Need Help?

If you get stuck, check the detailed guide: `firebase_setup_guide.md`
