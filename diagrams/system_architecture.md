# System Architecture Diagram — Dominion University Hostel Management System

```mermaid
flowchart TB
    subgraph ClientLayer["🖥️ CLIENT LAYER (Browser)"]
        direction TB
        UI["React.js SPA (Vite)"]
        Router["React Router v6"]
        AuthCtx["Auth Context Provider"]
        subgraph Pages["Page Components"]
            direction LR
            SP["Student Pages"]
            WP["Warden Pages"]
            AP["Admin Pages"]
            AuthP["Auth Pages"]
        end
        subgraph Components["Shared Components"]
            direction LR
            PR["ProtectedRoute"]
            Nav["Navigation / Sidebar"]
        end
    end

    subgraph ServiceLayer["⚡ SERVICE LAYER (Business Logic)"]
        direction LR
        AS["authService.js"]
        HS["hostelService.js"]
        ATS["attendanceService.js"]
        CS["complaintService.js"]
        NS["notificationService.js"]
    end

    subgraph FirebaseCloud["☁️ FIREBASE CLOUD PLATFORM"]
        direction TB
        subgraph AuthService["Firebase Authentication"]
            FA["Email / Password Auth"]
            PWR["Password Reset"]
        end
        subgraph Database["Cloud Firestore Database"]
            direction LR
            C1[("students")]
            C2[("staff")]
            C3[("hostels")]
            C4[("rooms")]
            C5[("bookings")]
            C6[("allocations")]
            C7[("attendance")]
            C8[("complaints")]
            C9[("notifications")]
        end
        subgraph Security["Firebase Security"]
            Rules["Firestore Security Rules"]
        end
    end

    subgraph Styling["🎨 STYLING & BUILD"]
        direction LR
        TW["Tailwind CSS"]
        PC["PostCSS"]
        Vite["Vite Build Tool"]
    end

    %% Connections
    UI --> Router
    Router --> Pages
    Router --> Components
    AuthCtx --> Pages
    Pages --> ServiceLayer
    Components --> ServiceLayer

    AS --> AuthService
    AS --> Database
    HS --> Database
    ATS --> Database
    CS --> Database
    NS --> Database

    Security --> Database
    Security --> AuthService

    Styling --> ClientLayer
```
