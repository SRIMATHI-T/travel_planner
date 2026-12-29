# WayGoQuest — Luxury Travel Planning & Hotel Booking Web Application

**WayGoQuest** is a modern, responsive full-stack travel planning and hotel booking web application built using the **MERN stack** (MongoDB, Express.js, React.js, Node.js) and adhering strictly to the **MVC (Model-View-Controller) architecture**.

Designed with custom CSS3 styling without Tailwind CSS, WayGoQuest provides a luxury digital concierge experience for discerning world travelers and a comprehensive control panel for platform administrators.

---

## 🌟 Key Features

### 1. Traveler Discovery & Planning
- **Curated Destination Discovery:** Explore world-class global destinations (Santorini, Swiss Alps, Kyoto, Bali, Amalfi Coast, Rajasthan, Maldives, Banff) with high-resolution imagery, seasonal climate, best travel periods, and daily expense estimates.
- **Landmark & Destination Search:** Dynamic multi-field search and category filtering with Google Places API integration and MongoDB text search fallback.
- **Handpicked Boutique Hotels & Suites:** Browse 5-star properties, view room layouts, bed configurations, square footage, and amenities.
- **Enforced 2-Night Minimum Stay Rule:** Business logic enforces a minimum 2-night stay for all luxury reservations to preserve sanctuary quality.
- **Room Capacity Limits:** Intelligent guest count validation against maximum room capacities preventing overbooking.
- **Conflict Prevention Engine:** Real-time database checks prevent conflicting or double-booked reservations.
- **Private Travel Guide Inquiries (Authenticated Access Only):** Direct inquiry communication with certified local historians, IFMGA alpine climbers, and cultural curators is exclusively protected for signed-in travelers. Unauthenticated visitors are guided to sign in before sending inquiries.

### 2. Payments & Automated Invoicing
- **Razorpay Checkout Integration:** Online credit/debit card and UPI payments with server-side HMAC SHA-256 signature verification.
- **Instant Verified Mock Payment Mode:** Seamless sandbox testing mode allowing 100% verified demo checkouts without real credit card charges.
- **Downloadable PDF Tax Invoices:** Built using **PDFKit**; computer-generated invoices complete with booking reference, guest details, price breakdown (subtotal + 12% GST), transaction stamps, and terms.

### 3. Community Feedback & 24-Hour Edit Window
- **5-Star Aspect Reviews:** Submit reviews with granular aspect scores across **Cleanliness**, **Location**, **Value**, **Service**, and **Amenities**.
- **24-Hour Edit/Delete Window:** In accordance with prompt requirements, travelers can edit or delete their personal reviews strictly within 24 hours of submission.
- **Concierge Responses:** Official administrator replies displayed beneath approved community feedback.

### 4. Separate Admin Control Panel (`/admin`)
- **Executive Dashboard:** Total registered users, total bookings, gross revenue, monthly revenue, and pending approval queues.
- **User Management:** Search, filter, paginate, activate, suspend, verify, and delete users, featuring **Bulk Actions** (Bulk Activate, Bulk Suspend, Bulk Delete).
- **Booking Management:** Audit all reservations with permitted status transitions (`pending` &rarr; `confirmed` / `rejected` / `cancelled`, `confirmed` &rarr; `completed` / `cancelled`) and internal admin notes.
- **Business Intelligence & Analytics:** Revenue trends, traveler registration velocity, and popular destinations booked.
- **Review Moderation Queue:** Approve or reject user reviews before public display and reply on behalf of concierge.
- **System Polling Alerts:** Real-time periodic HTTP polling (30s interval) notifying administrators of pending reservations and moderation queues.
- **Settings Management:** Configure Mock/Razorpay payment modes, minimum stay limits, and emergency concierge contact details.

---

## 🏗️ MVC Architecture & Project Structure

```text
travel_planner/
├── backend/
│   ├── config/
│   │   └── db.js                       # MongoDB connection
│   ├── models/
│   │   ├── User.js                     # User account & authentication
│   │   ├── Admin.js                    # Administrator profile & permissions
│   │   ├── Destination.js              # Travel destinations & landmarks
│   │   ├── Hotel.js                    # Hotels, policies & room types
│   │   ├── Booking.js                  # Reservation details & status
│   │   ├── Feedback.js                 # Aspect ratings & 24h moderation
│   │   ├── GuidePerson.js              # Private travel guides
│   │   ├── LoginEvent.js               # Audit security login events
│   │   └── PendingSignup.js            # Temporary OTP verification records
│   ├── controllers/
│   │   ├── authController.js           # Auth, OTP, Password reset
│   │   ├── userController.js           # Traveler profile & stats
│   │   ├── placeController.js          # Destination search & details
│   │   ├── hotelController.js          # Availability checks & rooms
│   │   ├── bookingController.js        # Reservation lifecycle & invoices
│   │   ├── paymentController.js        # Razorpay & Mock payment gateway
│   │   ├── feedbackController.js       # Reviews & 24h edit checks
│   │   ├── guideController.js          # Travel guide discovery
│   │   └── adminController.js          # Admin metrics, users, moderation
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── placeRoutes.js
│   │   ├── hotelRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── feedbackRoutes.js
│   │   ├── guideRoutes.js
│   │   └── adminRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js           # JWT token verification
│   │   ├── adminMiddleware.js          # Role-based admin authorization
│   │   └── errorMiddleware.js          # Centralized error handler
│   ├── services/
│   │   ├── otpService.js               # Nodemailer/Twilio OTP simulator
│   │   ├── paymentService.js           # Razorpay SDK & mock verification
│   │   ├── invoiceService.js           # PDFKit branded tax invoice generator
│   │   └── placesService.js            # Google Places API integration
│   ├── utils/
│   │   └── generateToken.js            # JWT signing helper
│   ├── app.js                          # Express application configuration
│   ├── server.js                       # Server entry point
│   ├── seed.js                         # Database seed script
│   ├── test_all_workflows.js           # Automated end-to-end verification
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html                  # HTML template with Razorpay SDK
    ├── src/
    │   ├── context/
    │   │   ├── AuthContext.js          # Authentication state provider
    │   │   └── ToastContext.js         # Toast notification system
    │   ├── services/
    │   │   ├── api.js                  # Axios interceptor instance
    │   │   ├── authService.js
    │   │   ├── placeService.js
    │   │   ├── hotelService.js
    │   │   ├── bookingService.js
    │   │   ├── paymentService.js
    │   │   ├── feedbackService.js
    │   │   ├── guideService.js
    │   │   └── adminService.js
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   ├── Footer.js
    │   │   ├── ProtectedRoute.js
    │   │   ├── AdminRoute.js
    │   │   ├── DestinationCard.js
    │   │   ├── HotelCard.js
    │   │   ├── GuideCard.js
    │   │   ├── StarRating.js
    │   │   ├── EmptyState.js
    │   │   ├── LoadingSpinner.js
    │   │   ├── OtpModal.js
    │   │   ├── PaymentModal.js
    │   │   └── ReviewModal.js
    │   ├── layouts/
    │   │   ├── MainLayout.js           # Traveler header & footer layout
    │   │   └── AdminLayout.js          # Admin sidebar & topbar layout
    │   ├── pages/
    │   │   ├── HomePage.js
    │   │   ├── DestinationsPage.js
    │   │   ├── DestinationDetailPage.js
    │   │   ├── HotelsPage.js
    │   │   ├── HotelDetailPage.js
    │   │   ├── BookingCheckoutPage.js
    │   │   ├── GuidesPage.js
    │   │   ├── LoginPage.js
    │   │   ├── RegisterPage.js
    │   │   ├── ForgotPasswordPage.js
    │   │   ├── UserDashboardPage.js
    │   │   └── NotFoundPage.js
    │   ├── admin/
    │   │   ├── AdminDashboardPage.js
    │   │   ├── AdminUsersPage.js
    │   │   ├── AdminBookingsPage.js
    │   │   ├── AdminAnalyticsPage.js
    │   │   ├── AdminFeedbackPage.js
    │   │   └── AdminSettingsPage.js
    │   ├── styles/
    │   │   ├── variables.css           # Luxury design tokens
    │   │   ├── global.css              # Reset, typography, buttons, tables
    │   │   ├── navbar.css
    │   │   ├── footer.css
    │   │   ├── home.css
    │   │   ├── destinations.css
    │   │   ├── hotels.css
    │   │   ├── booking.css
    │   │   ├── dashboard.css
    │   │   ├── admin.css
    │   │   └── auth.css
    │   ├── App.js
    │   └── index.js
    └── package.json
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** v18+ or v24+
- **MongoDB** running locally on `mongodb://127.0.0.1:27017`

### 2. Backend Setup
```bash
cd backend
npm install
node seed.js    # Seeds 8 destinations, 6 hotels, 4 guides, users & reviews
node server.js  # Runs API on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start       # Launches React app on http://localhost:3000
```

---

## 🔑 Demo Login Credentials

For quick evaluation, click the auto-fill demo buttons on the login page or use:

| Role | Email | Password | Access |
|---|---|---|---|
| **Administrator** | `admin@wanderguide.com` | `Admin@12345` | Full Admin Control Panel (`/admin`) + Traveler Portal |
| **Traveler** | `traveler@wanderguide.com` | `Traveler@12345` | Traveler Reservations, PDF Invoices, 24h Reviews |

*(New user registration also includes simulated 6-digit OTP delivery with instant one-click auto-fill for frictionless testing!)*

---

## 📡 REST API Reference

| Endpoint | Method | Description |
|---|---|---|
| `/api/auth/register` | `POST` | Dispatches 6-digit verification OTP (Email/SMS) |
| `/api/auth/verify-otp` | `POST` | Activates account, returns JWT token |
| `/api/auth/login` | `POST` | Authenticates traveler or administrator |
| `/api/places` | `GET` | List destinations with category & search filters |
| `/api/places/:slugOrId` | `GET` | Detailed destination with weather & nearby hotels |
| `/api/hotels` | `GET` | List hotels with price, rating & amenity filters |
| `/api/hotels/:id/check-availability` | `POST` | Checks room availability & enforces 2-night stay |
| `/api/bookings` | `POST` | Creates reservation with room capacity verification |
| `/api/bookings/my` | `GET` | Returns traveler's reservations |
| `/api/bookings/:id/invoice` | `GET` | Generates & streams PDFKit invoice |
| `/api/payments/mock-pay` | `POST` | Executes instant verified sandbox mock payment |
| `/api/payments/verify` | `POST` | Verifies Razorpay HMAC SHA-256 signature |
| `/api/feedback` | `POST` | Submits 5-star aspect review |
| `/api/feedback/:id` | `PUT` / `DELETE` | Edit/delete review within 24-hour limit |
| `/api/admin/dashboard` | `GET` | Admin metrics: Users, bookings, revenue |
| `/api/admin/users/bulk` | `POST` | Bulk activate, suspend, or delete users |
| `/api/admin/bookings/:id/status` | `PUT` | Updates status via permitted transition rules |
| `/api/admin/feedback/:id/moderate` | `PUT` | Moderates review & posts official concierge reply |
| `/api/admin/alerts` | `GET` | Polling endpoint for real-time administrator alerts |
#   t r a v e l _ p l a n n e r  
 #   t r a v e l _ p l a n n e r  
 