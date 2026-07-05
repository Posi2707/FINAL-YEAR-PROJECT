# System Flowchart — Dominion University Hostel Management System

```mermaid
flowchart TD
    START((Start)) --> VISIT["User Visits Website"]
    VISIT --> HAS_ACCT{"Has Account?"}

    HAS_ACCT -- No --> REG["Register Page"]
    REG --> SELECT_ROLE{"Select Role"}
    SELECT_ROLE --> STU_REG["Fill Student Form\n(Name, Email, Matric ID,\nCourse, Phone, Password)"]
    SELECT_ROLE --> STAFF_REG["Fill Staff Form\n(Name, Email, Phone, Password)"]
    STU_REG --> CREATE_AUTH["Firebase Auth\nCreate Account"]
    STAFF_REG --> CREATE_AUTH
    CREATE_AUTH --> STORE_PROFILE["Store Profile in Firestore\n(students / staff collection)"]
    STORE_PROFILE --> LOGIN_PAGE

    HAS_ACCT -- Yes --> LOGIN_PAGE["Login Page"]
    LOGIN_PAGE --> ENTER_CRED["Enter Email & Password"]
    ENTER_CRED --> AUTH_CHECK{"Firebase Auth\nValidation"}
    AUTH_CHECK -- Failed --> ERROR["Show Error Message"]
    ERROR --> LOGIN_PAGE

    AUTH_CHECK -- Success --> FETCH_PROFILE["Fetch User Profile\nfrom Firestore"]
    FETCH_PROFILE --> PROFILE_EXISTS{"Profile Found?"}
    PROFILE_EXISTS -- No --> NO_PROFILE["Show Profile Not Found\nRecovery Screen"]
    NO_PROFILE --> LOGIN_PAGE

    PROFILE_EXISTS -- Yes --> ROLE_CHECK{"Check User Role"}

    %% Student Flow
    ROLE_CHECK -- Student --> STU_DASH["📚 Student Dashboard"]
    STU_DASH --> STU_ACTIONS{"Student Actions"}
    STU_ACTIONS --> BROWSE["Browse Available\nHostels & Rooms"]
    BROWSE --> SUBMIT_BOOK["Submit Booking\nRequest"]
    SUBMIT_BOOK --> BOOK_PENDING["Booking Status:\nPending ⏳"]

    STU_ACTIONS --> VIEW_BOOK["View My Bookings\n& Allocation Status"]
    STU_ACTIONS --> FILE_COMP["Submit Complaint\n(Subject, Description)"]
    FILE_COMP --> COMP_PENDING["Complaint Status:\nPending ⏳"]
    STU_ACTIONS --> VIEW_COMP["View My Complaints"]
    STU_ACTIONS --> VIEW_ATT["View My\nAttendance Records"]

    %% Warden Flow
    ROLE_CHECK -- Warden --> WAR_DASH["🏠 Warden Dashboard"]
    WAR_DASH --> WAR_ACTIONS{"Warden Actions"}
    WAR_ACTIONS --> MANAGE_ROOMS["Manage Rooms\n(Add / Edit / View)"]
    WAR_ACTIONS --> REVIEW_BOOK["Review Booking\nRequests"]
    REVIEW_BOOK --> BOOK_DECISION{"Approve or\nDecline?"}
    BOOK_DECISION -- Approve --> APPROVE["Approve Booking\n→ Create Allocation\n→ Mark Room Unavailable"]
    BOOK_DECISION -- Decline --> DECLINE["Decline Booking\n→ Mark Room Available"]
    APPROVE --> NOTIFY_STU["📩 Send Notification\nto Student"]
    DECLINE --> NOTIFY_STU

    WAR_ACTIONS --> RECORD_ATT["Record Student\nAttendance"]
    WAR_ACTIONS --> MANAGE_COMP["View & Update\nComplaint Status"]
    MANAGE_COMP --> COMP_UPDATE["Update Status:\npending → in-progress → resolved"]

    %% Admin Flow
    ROLE_CHECK -- Admin --> ADM_DASH["⚙️ Admin Dashboard"]
    ADM_DASH --> ADM_ACTIONS{"Admin Actions"}
    ADM_ACTIONS --> MANAGE_HOST["Manage Hostels\n(Add / Edit / Delete)"]
    ADM_ACTIONS --> VIEW_STUDENTS["View All\nRegistered Students"]
    ADM_ACTIONS --> VIEW_ALLOC["View All\nRoom Allocations"]
    ADM_ACTIONS --> VIEW_ALL_COMP["View All Complaints\nacross Hostels"]

    %% Logout
    STU_ACTIONS --> LOGOUT["🚪 Logout"]
    WAR_ACTIONS --> LOGOUT
    ADM_ACTIONS --> LOGOUT
    LOGOUT --> LOGIN_PAGE
```
