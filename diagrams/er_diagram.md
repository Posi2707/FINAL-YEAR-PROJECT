# Entity-Relationship (ER) Diagram — Dominion University Hostel Management System

```mermaid
erDiagram
    STUDENTS {
        string id PK "Firebase Auth UID"
        string name
        string email
        string phone
        string student_id "Matric Number"
        string course
        string role "student"
        timestamp created_at
    }

    STAFF {
        string id PK "Firebase Auth UID"
        string name
        string email
        string phone
        string role "warden | admin"
        timestamp created_at
    }

    HOSTELS {
        string id PK "Auto-generated"
        string name
        string description
        string gender "Male | Female"
        int total_rooms
        timestamp created_at
    }

    ROOMS {
        string id PK "Auto-generated"
        string hostel_id FK
        string room_number
        int capacity
        string room_type "Single | Double | Shared"
        boolean is_available
        timestamp created_at
    }

    BOOKINGS {
        string id PK "Auto-generated"
        string student_id FK
        string room_id FK
        string hostel_id FK
        string student_name
        string room_number
        string hostel_name
        string status "pending | approved | declined"
        timestamp created_at
        timestamp updated_at
    }

    ALLOCATIONS {
        string id PK "Auto-generated"
        string student_id FK
        string room_id FK
        string hostel_id FK
        string student_name
        string room_number
        string hostel_name
        string status "active | inactive"
        timestamp allocated_date
    }

    ATTENDANCE {
        string id PK "Auto-generated"
        string student_id FK
        string room_id FK
        string student_name
        string room_number
        timestamp check_in_time
        timestamp date
    }

    COMPLAINTS {
        string id PK "Auto-generated"
        string student_id FK
        string student_name
        string hostel_name
        string room_number
        string subject
        string description
        string status "pending | in-progress | resolved"
        timestamp created_at
        timestamp resolved_at
    }

    NOTIFICATIONS {
        string id PK "Auto-generated"
        string userId FK
        string message
        string type "info | warning | success"
        boolean read
        timestamp created_at
    }

    STUDENTS ||--o{ BOOKINGS : "submits"
    STUDENTS ||--o{ ALLOCATIONS : "receives"
    STUDENTS ||--o{ ATTENDANCE : "records"
    STUDENTS ||--o{ COMPLAINTS : "files"
    STUDENTS ||--o{ NOTIFICATIONS : "receives"
    STAFF ||--o{ NOTIFICATIONS : "receives"
    HOSTELS ||--o{ ROOMS : "contains"
    ROOMS ||--o{ BOOKINGS : "requested for"
    ROOMS ||--o{ ALLOCATIONS : "assigned to"
    ROOMS ||--o{ ATTENDANCE : "tracked in"
```
