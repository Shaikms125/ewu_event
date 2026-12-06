# EventHub — Requirements and Design

## Requirement analysis

### Functional requirements

| ID | Requirement | Acceptance criterion |
|---|---|---|
| FR-01 | User registration and login | A participant or organizer can create an account and log in with email/password. |
| FR-02 | Event creation | An organizer can create an event with all required details. |
| FR-03 | Event information management | The owner can update or delete an event. |
| FR-04 | Browse and search events | Visitors can view and search available events by title, description, or venue. |
| FR-05 | Event registration | A logged-in participant can register while the deadline is open and seats remain. |
| FR-06 | Registration confirmation | A successful registration is stored as confirmed and shown in the participant dashboard. |
| FR-07 | Participant management | An organizer can retrieve the participant list for their event through the API. |
| FR-08 | Registration cancellation | A participant can cancel an active registration and release the seat. |
| FR-09 | Capacity management | The system calculates remaining seats and prevents over-registration transactionally. |
| FR-10 | Input validation | Required fields, password length, dates, capacity, and fee are validated client- and server-side. |

### Non-functional requirements

- **NFR-01 Usability:** responsive interface, readable feedback messages, and a registration flow that can be completed in a few steps.
- **NFR-02 Security and reliability:** passwords are hashed, authenticated endpoints use signed HTTP-only cookies, SQL uses parameterized queries, and registration uses a database transaction with row locking.
- **NFR-03 Deployability:** the application can run locally with Node.js/PostgreSQL and can be deployed as one Render web service connected to Neon.

### Primary actors

- **Visitor:** browses and searches public events; can register an account.
- **Participant:** logs in, registers for events, views confirmations, and cancels registrations.
- **Organizer:** creates, edits, deletes, and monitors events and their participant lists.
- **Database:** stores users, events, and registrations and enforces keys/constraints.

### Edge cases

1. Two participants attempt the final seat at the same time: the event row is locked before counting registrations.
2. A participant submits a duplicate registration: the unique key and application check return a clear conflict.
3. A registration is attempted after the deadline or after capacity is reached: the operation is rejected without creating a record.
4. An organizer tries to edit another organizer's event: ownership filtering returns not found/forbidden behavior.
5. A participant cancels twice: only an active registration can be cancelled.

## Use case diagram

```mermaid
flowchart LR
  Visitor((Visitor)) --> Browse[Browse/search events]
  Visitor --> Register[Create account]
  Participant((Participant)) --> Login[Log in]
  Participant --> EventRegistration[Register for event]
  Participant --> Cancel[Cancel registration]
  Participant --> Confirmation[View confirmation]
  Organizer((Organizer)) --> Login
  Organizer --> Create[Create event]
  Organizer --> Manage[Update/delete event]
  Organizer --> Participants[View participants]
```

## Activity diagram: registration

```mermaid
flowchart TD
  A([Start]) --> B[Browse/search events]
  B --> C[Open event details]
  C --> D{Logged in?}
  D -- No --> E[Log in or register]
  E --> D
  D -- Yes --> F{Deadline open?}
  F -- No --> X[Show deadline error]
  F -- Yes --> G{Seats available?}
  G -- No --> Y[Show full event]
  G -- Yes --> H{Already registered?}
  H -- Yes --> Z[Show duplicate error]
  H -- No --> I[Create confirmed registration]
  I --> J[Display confirmation and remaining seats]
  J --> K([End])
```

## Class diagram

```mermaid
classDiagram
  class User { +id; +name; +email; +role; +register(); +login() }
  class Event { +id; +title; +date; +venue; +capacity; +create(); +update(); +delete() }
  class Registration { +id; +status; +registeredAt; +confirm(); +cancel() }
  User "1" --> "0..*" Event : organizes
  User "1" --> "0..*" Registration : owns
  Event "1" --> "0..*" Registration : receives
```

## Context diagram (DFD Level 0)

```mermaid
flowchart LR
  P[Participant] -->|account, search, registration, cancellation| S((EventHub System))
  O[Organizer] -->|event and participant operations| S
  S -->|events, confirmations, errors| P
  S -->|event status and participant list| O
  S <--> D[(PostgreSQL Database)]
```

## DFD Level 1

```mermaid
flowchart LR
  P[Participant] --> A[1.0 Authenticate]
  O[Organizer] --> A
  A <--> U[(Users)]
  O --> B[2.0 Manage events]
  B <--> E[(Events)]
  P --> C[3.0 Browse/search]
  C --> E
  P --> D[4.0 Register/cancel]
  D <--> R[(Registrations)]
  D --> E
  B --> O
  D --> P
```

## ERD

```mermaid
erDiagram
  USERS ||--o{ EVENTS : organizes
  USERS ||--o{ REGISTRATIONS : makes
  EVENTS ||--o{ REGISTRATIONS : receives
  USERS { int id PK; varchar name; varchar email UK; varchar password_hash; varchar role }
  EVENTS { int id PK; int organizer_id FK; varchar title; date event_date; time event_time; varchar venue; date registration_deadline; int capacity; decimal fee }
  REGISTRATIONS { int id PK; int event_id FK; int participant_id FK; varchar status; timestamp registered_at; timestamp cancelled_at }
```
