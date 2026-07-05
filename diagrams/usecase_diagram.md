# Use Case Diagram — Dominion University Hostel Management System

```mermaid
flowchart LR
    subgraph Actors
        S(("👨‍🎓 Student"))
        W(("🏢 Hall Warden"))
        A(("👨‍💼 Administrator"))
    end

    subgraph Authentication["🔐 Authentication Module"]
        UC1["Register Account"]
        UC2["Login"]
        UC3["Forgot Password / Reset"]
        UC4["Logout"]
    end

    subgraph StudentModule["📚 Student Module"]
        UC5["View Dashboard"]
        UC6["Browse Available Rooms"]
        UC7["Submit Booking Request"]
        UC8["View My Bookings"]
        UC9["Submit Complaint"]
        UC10["View My Complaints"]
        UC11["View My Attendance"]
    end

    subgraph WardenModule["🏠 Warden Module"]
        UC12["View Warden Dashboard"]
        UC13["Manage Rooms"]
        UC14["Review Booking Requests"]
        UC15["Approve / Decline Booking"]
        UC16["Record Student Attendance"]
        UC17["View / Manage Complaints"]
    end

    subgraph AdminModule["⚙️ Admin Module"]
        UC18["View Admin Dashboard"]
        UC19["Manage Hostels"]
        UC20["View All Students"]
        UC21["View All Allocations"]
        UC22["View All Complaints"]
    end

    subgraph SystemServices["🔔 System Services"]
        UC23["Send Notifications"]
        UC24["Receive Notifications"]
    end

    %% Student connections
    S --- UC1
    S --- UC2
    S --- UC3
    S --- UC4
    S --- UC5
    S --- UC6
    S --- UC7
    S --- UC8
    S --- UC9
    S --- UC10
    S --- UC11
    S --- UC24

    %% Warden connections
    W --- UC2
    W --- UC4
    W --- UC12
    W --- UC13
    W --- UC14
    W --- UC15
    W --- UC16
    W --- UC17
    W --- UC24

    %% Admin connections
    A --- UC2
    A --- UC4
    A --- UC18
    A --- UC19
    A --- UC20
    A --- UC21
    A --- UC22
    A --- UC24

    %% System auto-triggers
    UC15 -. "triggers" .-> UC23
    UC17 -. "triggers" .-> UC23
```
