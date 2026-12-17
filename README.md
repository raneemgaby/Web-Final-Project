# Web Final Project
Members:
240408934 RANEEM JEBRIL MOHD ISHAQ ALHASHEEM
240408906 Fatemah Baaj
240408910 RAIIANA IUNUZOV

## GitHub Repository

https://github.com/raneemgaby/Web-Final-Project

# Cloud Airlines

Cloud Airlines is a full-stack airline reservation web application that three students developed for their university Web Programming final project.Passengers can search for international flights,compare ticket classes, choose additional services,enter their personal information, complete simulated payments and manage their reservations.
Both registered users and guest passengers can use the application.Flight schedules,payments and refunds are included for educational demonstration purposes.

## 1. Main Features

- Flight search by departure airport,destination airport,date and passenger count.
- Airport autocomplete,travel calendar and date validation.
- Flight filtering by ticket class and stops, and sorting by price, departure time and duration.
- Economy,Comfort and VIP ticket classes.
- Price display in USD,EUR and TRY using predefined exchange rates.
- Flight details,interactive seat selection, meal options and extra baggage selection.
- Account registration,login,Remember Me,password recovery and logout.
- Personal account information and Cloud Coins balance.
- Passenger information validation and registered-user autofill.
- Guest and registered-user checkout with simulated payment processing.
- Booking confirmation and downloadable PDF tickets.
- My Trips with upcoming, past and cancelled reservations for registered users.
- Eligible booking cancellation, simulated refunds and restored seat availability.
- QR code booking verification and flight-number lookup.

## 2. Technology Stack

| Technology | Purpose |
| --- | --- |
| React | Frontend components and user interface |
| Vite | Frontend development and production build |
| JavaScript, HTML, CSS, Tailwind CSS | Application logic, structure and styling |
| React Router | Page navigation |
| React DayPicker and date-fns | Calendar and date handling |
| Node.js and Express.js | Backend and REST APIs |
| PostgreSQL and pg | Relational database and database connection |
| Docker and Docker Compose | Database and pgAdmin container management |
| pgAdmin | Database administration |
| Nodemailer | Password recovery email service |
| jsPDF, qrcode and qrcode.react | PDF tickets and QR codes |
| Git and GitHub | Version control and collaboration |

## 3. System Architecture

The project is organized into three layers:

React frontend (localhost:5173)
          |
          | HTTP requests / JSON responses
          v
Express backend (localhost:3000)
          |
          | SQL queries through pg
          v
PostgreSQL database (localhost:5432)


The frontend handles forms,navigation and user interactions, and displays the data. The backend handles authentication, validation, pricing, booking operations and database communication. PostgreSQL stores the application data.The frontend and backend use shared JavaScript modules to follow the same validation and pricing rules.

PostgreSQL and pgAdmin run in Docker containers, while the frontend and backend run locally using npm commands.

## 4. Project Structure

Web-Final-Project/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── data/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.css
│   │   ├── AuthBooking.css
│   │   ├── index.css
│   │   ├── main.jsx
│   │   ├── tailwind.css
│   │   └── App.jsx
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── controllers/
│   ├── data/
│   ├── database/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── validators/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── shared/
├── compose.yaml
├── .env.example
├── .gitignore
└── README.md


- `frontend/src/pages/`: Application pages, including HomePage, SearchResults, FlightDetails, LoginPage, CreateAccountPage, ForgotPasswordPage, PassengerInfoPage, paymentPage, BookingConfirmation, AccountPage, TrackingPage, MyTrips and DigitalTicket.
- `frontend/src/components/`: Reusable interface components.
- `frontend/src/api/` and `frontend/src/services/`: Communication with backend APIs.
- `frontend/src/utils/`: Flight filtering, booking utilities, payment calculations and ticket generation.
- `backend/routes/`: API endpoint definitions.
- `backend/controllers/`: Request handling for authentication, accounts, passengers and payments.
- `backend/database/`: Database connection, SQL schemas, migrations and flight generation scripts.
- `backend/middleware/`: Authentication and request validation.
- `backend/services/`: Password hashing, sessions, password recovery, email and Cloud Coins logic.
- `shared/`: Shared validation, date utilities, seat layout, meal options and baggage calculations.

## 5. Database Design

The PostgreSQL database has seven main relational tables:

| Table | Description |
| --- | --- |
| airports | Airport codes, cities, countries, coordinates and time zones |
| airlines | Airline names, codes and logos |
| flights | Routes, schedules, aircraft, stops and flight services |
| ticket_classes | Class prices, available seats, baggage allowances and class benefits |
| accounts | Registered passenger details, password hashes and coin balances |
| bookings | Reservation references, flight and class references, payment amounts, discounts and cancellation information |
| passengers | Passenger details, passport information, selected seats, meals, baggage and individual seat and meal prices |

### Relationships

- One airline can operate many flights.
- Each flight references departure and arrival airports.
- One flight can have multiple ticket classes.
- One account can have multiple bookings.
- Each booking references a flight and ticket class.
- One booking can contain multiple passengers.
- Guest bookings can exist without an account reference.

Primary keys, foreign keys, unique constraints and validation rules help maintain data integrity. Payment and cancellation operations use database transactions to keep reservation records and seat availability consistent.

### Demonstration Flight Data

The generation scripts target 10,000 international flights scheduled from December 21 to December 26, 2026, with three ticket classes per flight (30,000 generated ticket class records). SQL files initialize the airport and airline reference data, while separate JavaScript scripts generate the flight and ticket class records.

The database uses a persistent Docker volume to keep the stored data when containers are stopped and restarted under normal conditions.

## 6. Booking Workflow and Pricing

1. Search for a flight on the homepage.
2. Compare available flights and ticket classes in Search Results.
3. Select a flight, seats, meals and extra baggage in Flight Details.
4. Enter and validate passenger information.
5. Review the booking total and complete the simulated payment.
6. Receive booking confirmation and a digital ticket. Registered users can also access their reservations in My Trips.

### Aircraft Seat Layout

| Class | Rows | Maximum seats |
| --- | --- | ---: |
| VIP | 1-3 | 18 |
| Comfort | 4-7 | 24 |
| Economy | 8-12 | 30 |
| Total | 1-12 | 72 |

Each row contains seats A through F. Window seats A and F cost an additional $10 each. The application retrieves occupied seats from the backend and checks them again during payment.

### Additional Services

- Meal prices depend on the selected dish. The standard default meal and No Meal option have no additional charge.
- Extra baggage is limited to 30 kg per passenger. The first 10 kg cost $3 per kg, and each additional kilogram costs $2.50.
- Individual seat and meal prices are stored with passenger records.

### Cloud Coins

Registered users earn 5 coins per purchased ticket. Users with at least 100 coins can redeem 100 coins for a 10% discount. Guest users cannot earn or redeem coins.

The application calculates the final amount as follows:

```text
Ticket price total + seat charges + meal charges + extra baggage charges
- applicable Cloud Coins discount = final payment amount
```

The backend recalculates prices and checks availability before saving a successful booking. The application records payments in USD.

### Cancellation and Digital Tickets

Registered users can cancel eligible confirmed, paid reservations before departure. Under the demonstration refund policy, the application records the full amount paid as the refund and restores the reserved seat count. No real money is transferred.

PDF tickets contain booking and passenger information and a QR code linked to the application's booking verification page. Guest passengers can download their tickets from booking confirmation without registering.

## 7. REST API Overview

All the API paths listed below are relative to `http://localhost:3000`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/health | Backend and database health check |
| GET | /api/airports | Retrieve airport information |
| GET | /api/flights | Search available flights |
| GET | /api/flights/:id | Retrieve flight details |
| GET | /api/flights/:id/seats | Retrieve occupied seats |
| GET | /api/flights/tracking/:flightNumber | Look up a flight by number |
| POST | /api/auth/register | Register an account |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Retrieve the current authenticated account |
| POST | /api/auth/logout | End the current session |
| POST | /api/auth/forgot-password | Request password recovery |
| POST | /api/auth/verify-code | Verify a recovery code |
| POST | /api/auth/reset-password | Reset a password |
| GET | /api/accounts/:accountId | Retrieve authorized account information |
| GET | /api/passengers | Check passenger API status |
| POST | /api/passengers | Validate passenger information |
| POST | /api/payments | Process a simulated payment |
| GET | /api/bookings | Retrieve the signed-in user's bookings |
| GET | /api/bookings/:id | Retrieve an owned booking |
| GET | /api/bookings/:id/passengers | Retrieve passengers for an owned booking |
| DELETE | /api/bookings/:id | Cancel an eligible owned booking |
| GET | /api/bookings/verify/:reference | Verify a booking reference |

## 8. Security and Validation

- Passwords are hashed using Node.js scrypt with random salts.
- Authentication uses HttpOnly cookies with SameSite=Lax and Secure enabled in production.
- Backend sessions expire after 24 hours or 30 days when Remember Me is selected. Without Remember Me, the browser cookie is a session cookie.
- Authentication middleware and account ownership checks protect private operations.
- Shared and backend validation check registration, passenger information, flight search and payment data.
- Parameterized SQL queries are used for user-provided database query values.
- Payment transactions, duplicate payment checks and seat availability checks help prevent inconsistent bookings.
- Database passwords and optional email credentials are configured through environment variables, not committed to the repository.

## 9. Installation and Setup

### Requirements

- Node.js 22.12 or later (a supported LTS version is recommended)
- npm
- Docker Desktop with Docker Compose
- Git, if cloning the repository
- A modern web browser

The commands below are for PowerShell on Windows. Run them from the project root unless a step says otherwise.

### Step 1: Obtain the project

If using GitHub:

```powershell
git clone https://github.com/raneemgaby/Web-Final-Project.git
cd Web-Final-Project
```

Use the final submitted branch. If using the submitted ZIP file, extract it and open a terminal in the extracted project folder instead.

### Step 2: Configure environment variables

If you are setting up the project for the first time, copy the provided examples:

```powershell
Copy-Item .env.example .env
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Do not overwrite existing environment files if the application is already configured.

Root `.env`:

```env
POSTGRES_PASSWORD=your_database_password
PGADMIN_PASSWORD=your_pgadmin_password
```

`backend/.env`:

```env
PORT=3000
CLIENT_ORIGIN=http://localhost:5173
DB_HOST=localhost
DB_PORT=5432
DB_NAME=flight_booking
DB_USER=flight_admin
DB_PASSWORD=your_database_password
ENABLE_DEMO_BOOKINGS=false
```

`frontend/.env`:

```env
VITE_API_URL=http://localhost:3000/api
VITE_API_BASE_URL=http://localhost:3000
VITE_PUBLIC_URL=http://localhost:5173
```

Replace the example passwords with local passwords. The backend DB_PASSWORD must match the PostgreSQL password configured in the root .env file. For an existing database volume, use the password with which the database was originally initialized.

Password recovery defaults to demonstration email mode. The backend prints recovery messages and codes in the terminal. Real email delivery is optional and requires EMAIL_MODE=real, EMAIL_USER and EMAIL_APP_PASSWORD in backend/.env. Never commit actual email credentials.

### Step 3: Start PostgreSQL and pgAdmin

Start Docker Desktop, then run:

```powershell
docker compose up -d
docker compose ps
```

Wait for PostgreSQL to finish initializing. Check its logs if necessary:

```powershell
docker compose logs postgres
```

On a new empty database volume, Docker automatically executes the schema, migration and reference-data SQL files mounted by compose.yaml.

### Step 4: Install dependencies

```powershell
npm --prefix backend ci
npm --prefix frontend ci
```

The project includes the package-lock.json files. The node_modules directories are generated locally, so they do not need to be included in the submitted archive.

### Step 5: Generate demonstration flights and ticket classes

For a new database, run the following after PostgreSQL is ready and backend/.env is configured:

```powershell
npm --prefix backend run seed:flights
npm --prefix backend run seed:ticket-classes
```

The flight generation script prepares the demonstration schedule. The second script creates the Economy, Comfort and VIP ticket classes. Existing databases should be reviewed before running generation scripts because obsolete unbooked generated flights may be removed.

### Step 6: Start the backend

Open a terminal in the project root:

```powershell
npm --prefix backend run dev
```

Check the health endpoint in a browser: http://localhost:3000/api/health

A successful response reports that the database is connected.

### Step 7: Start the frontend

Open another terminal in the project root:

```powershell
npm --prefix frontend run dev
```

Open http://localhost:5173 in your browser. Use dates within the demonstration flight schedule when searching for flights.

### Local Services

| Service | Address |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3000 |
| Health check | http://localhost:3000/api/health |
| pgAdmin | http://localhost:5050 |
| PostgreSQL | localhost:5432 |

To use pgAdmin, sign in with admin@example.com and the PGADMIN_PASSWORD configured in the root .env. Register a database server using host `postgres`, port `5432`, maintenance database `flight_booking`, username `flight_admin` and the configured PostgreSQL password. The hostname `postgres` is used inside the Docker network; the locally running backend uses `localhost`.

### Existing Database Volumes

Docker initialization scripts run only when the database volume is first initialized. Existing databases may require the SQL migrations in backend/database/, including passenger-pricing-schema.sql and align-ticket-capacities.sql. Review the existing schema, back up the database and check active bookings before applying migrations. The capacity migration is intended for legacy databases, not a required step for a fresh installation.

Do not use `docker compose down -v` unless you intentionally want to delete the stored database and pgAdmin data.

## 10. Useful Commands

| Command | Purpose |
| --- | --- |
| docker compose up -d | Start containers |
| docker compose ps | Check container status |
| docker compose logs postgres | Inspect PostgreSQL logs |
| docker compose down | Stop and remove containers without deleting named volumes |
| docker volume ls | List Docker volumes |
| npm --prefix backend run dev | Start the backend |
| npm --prefix frontend run dev | Start the frontend |
| npm --prefix frontend run build | Create a frontend production build |
| npm --prefix frontend test | Run the included frontend utility tests |
| npm --prefix backend run seed:flights | Generate demonstration flights |
| npm --prefix backend run seed:ticket-classes | Generate ticket classes |

## 11. Team Members and Individual Contributions

All three members worked together on the project. The sections below describe each member’s assigned responsibilities and contributions to the shared application.

### Raneem — Authentication, Passenger Information and Payment

Development branch: `raneem-work`

- Registration, login, Remember Me and password recovery pages.
- Password hashing, account authentication, session management and authentication middleware.
- Passenger information page, form validation and account information autofill.
- Payment page, card form validation and booking confirmation.
- Backend payment processing, duplicate payment checks and transactional booking creation.
- Cloud Coins earning and redemption, discount calculation and account balance updates.
- Guest checkout and guest ticket access.
- Integration of selected seats, meals and baggage into payment calculations.
- Storage of individual passenger seat and meal prices.
- Booking navigation and unfinished-booking protection.

### Raiiana — Flight Search, Database, My Trips and Project Integration

Development branch: `raiiana`

- Search and Results page, flight cards, search summaries, filters, sorting and currency selection.
- Flight and airport REST APIs, search validation and frontend API integration.
- PostgreSQL database design, relationships, constraints, connection and SQL migrations.
- Docker Compose configuration, persistent volumes and automatic database initialization.
- Airport and airline reference data, flight generation and ticket class generation.
- Flight availability, occupied seat API and ticket capacity alignment.
- My Trips page, reservation grouping and booking detail display.
- Booking ownership checks, cancellation, simulated refund and seat restoration.
- PDF digital ticket generation and QR code booking verification.
- Integration of all three members' work, shared application routing and backend server configuration.
- Repository coordination, integration branch management and final project documentation.

### Fatemah — Homepage, Account, Flight Details and Additional Services

Development branch: `fatemah-work`

- Homepage layout, flight search form and travel calendar.
- Navigation header and account interface improvements.
- Account profile information, logout interface and Cloud Coins balance presentation.
- Flight tracking page and integration with flight-number lookup.
- Flight Details page, aircraft seat layout and class-specific seat selection.
- Occupied seat display and window seat pricing.
- Meal categories, individual dish selection and meal pricing.
- Additional baggage options, custom baggage weight and input validation.
- Dynamic booking price presentation and transfer of selected services to the checkout workflow.
- Welcome screen, responsive styling and interface improvements.

### Git and GitHub Collaboration

Each of us developed their assigned features in an individual branch. The team used additional integration and improvement branches to bring the application together. The `integration` branch brings the members' contributions together for final submission to `main`.

## 12. Testing and Project Limitations

The repository includes frontend flight utility tests and commands for building the frontend. During development, the team checked selected features through browser interactions, API requests, database queries and frontend builds. A complete end-to-end regression test of the final integrated application and a fresh installation have not been independently verified for this documentation.

Cloud Airlines is designed for educational demonstration rather than use as a production airline reservation service:

- Flight schedules are generated for December 21-26, 2026; they are not live commercial airline inventory.
- The homepage displays a round-trip option, but currently passes an empty return date to Search Results. The completed booking workflow is one-way.
- Flight tracking retrieves stored flight information rather than real-time aircraft positions.
- Currency conversions use predefined rates, not a live exchange-rate service.
- Payments and refunds are simulated; no real card transactions occur.
- Cancellation does not reverse Cloud Coins earned or redeemed during the original payment.
- Sessions are stored in backend memory and are lost when the backend restarts.
- Password recovery uses terminal-based demonstration email delivery by default.
- QR verification requires access to the running application. Localhost ticket links are intended for local demonstration.
- Historical reservations may retain seats from the previous aircraft layout or lack original individual seat and meal price information.

## 13. Conclusion

Through its complete educational airline booking workflow, Cloud Airlines demonstrates how full-stack web development works. The project brings together React interfaces, Express REST APIs, PostgreSQL data management, Docker, authentication, validation, simulated payments and collaborative software development. All three team members contributed to the shared application.
