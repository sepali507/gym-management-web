# Gym Management System

A comprehensive full-stack gym management system with integrated payment processing and member registration.

## Features

### 🏠 Home Page
- **3 Membership Plans**: Basic ($39/month), Premium ($59/month), VIP ($99/month)
- **Plan Selection**: Users can click on any plan to start registration with that plan pre-selected
- **Responsive Design**: Modern UI built with Tailwind CSS

### 🔐 New Registration Flow
1. **Plan Selection**: Choose from Basic, Premium, or VIP membership plans
2. **Registration Form**: Fill in personal details (name, email, phone, password)
3. **Stripe Payment**: Redirects to Stripe's secure checkout page
4. **Account Creation**: After successful payment, user account is automatically created
5. **Auto Login**: Users are logged in immediately after successful registration

### 👨‍💼 Admin Dashboard
- Member management (add, view, delete members)
- Equipment inventory tracking
- Payment history monitoring
- Announcements management
- Real-time analytics and statistics

### 👤 Member Portal
- Digital check-in/check-out system
- Attendance history tracking
- Payment status and history
- Membership information
- Gym announcements

## Technology Stack

### Frontend
- **React 18** with Vite for fast development
- **React Router DOM v6** for navigation
- **Tailwind CSS** for styling
- **Lucide React** for icons

### Backend
- **Node.js** with Express.js
- **MySQL** database with connection pooling
- **JWT** authentication
- **Stripe** payment processing
- **bcryptjs** for password hashing

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MySQL database
- Stripe account (for payment processing)

### Backend Setup

1. **Navigate to SERVER directory**:
   ```bash
   cd SERVER
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Variables**:
   Create a `.env` file in the SERVER directory with:
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=gym_management
   
   # JWT Secret
   JWT_SECRET=your_jwt_secret_key
   
   # Stripe Configuration
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
   
   # Client URL (for Stripe redirects)
   CLIENT_URL=http://localhost:3000
   
   # Server Port
   PORT=5000
   ```

4. **Database Setup**:
   ```bash
   # Import the database schema
   mysql -u root -p < Gym_management.sql
   ```

5. **Start the server**:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to CLIENT directory**:
   ```bash
   cd CLIENT
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

The application will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## Registration Flow

### For New Users:

1. **Visit the Home Page**: Browse the three membership plans
2. **Select a Plan**: Click on "Start [Plan] Plan" button
3. **Fill Registration Form**: Complete personal information
4. **Payment Processing**: Redirected to Stripe Checkout
5. **Account Creation**: After payment success, account is created automatically
6. **Member Dashboard**: Immediate access to member features

### Plan Details:

- **Basic Membership ($39/month)**:
  - Digital check-in/check-out system
  - Standard gym equipment access
  - Access hours: 6AM - 10PM
  - Online payment processing
  - Access to gym announcements

- **Premium Membership ($59/month)**:
  - All Basic features
  - 24/7 gym access
  - Premium equipment access
  - Detailed workout history tracking
  - Personalized fitness dashboard

- **VIP Membership ($99/month)**:
  - All Premium features
  - Priority access to all equipment
  - Monthly fitness consultation
  - Advanced analytics and reports
  - Dedicated VIP support

## API Endpoints

### Authentication
- `POST /api/auth/register` - Traditional registration (deprecated)
- `POST /api/auth/login` - User login
- `POST /api/auth/register-after-payment` - Complete registration after payment

### Payment Processing
- `POST /api/payments/create-checkout-session` - Create Stripe checkout session
- `POST /api/payments/webhook` - Stripe webhook handler
- `POST /api/payments/create-payment-intent` - Create payment intent for members

### Admin Routes (Protected)
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/members` - List all members
- `POST /api/admin/members` - Add new member
- `DELETE /api/admin/members/:id` - Delete member
- `GET /api/admin/equipment` - List equipment
- `POST /api/admin/equipment` - Add equipment
- `DELETE /api/admin/equipment/:id` - Delete equipment
- `POST /api/admin/announcements` - Create announcement
- `DELETE /api/admin/announcements/:id` - Delete announcement
- `GET /api/admin/payments` - View all payments

### Member Routes (Protected)
- `GET /api/member/info` - Get member profile
- `POST /api/member/attendance` - Check-in/check-out
- `GET /api/member/attendance/history` - Attendance history
- `GET /api/member/payments` - Payment history

### Public Routes
- `GET /api/announcements` - List announcements
- `GET /api/health` - Health check

## Database Schema

The system uses 7 main tables:
- `users` - User accounts and authentication
- `member_profiles` - Extended member information
- `equipment` - Gym equipment inventory
- `attendance` - Check-in/check-out records
- `announcements` - Admin announcements
- `payments` - Payment transactions
- `receipts` - Payment receipts

## Security Features

- JWT-based authentication
- Role-based access control (Admin/Member)
- Password hashing with bcrypt
- Input validation and sanitization
- SQL injection protection with parameterized queries
- CORS configuration
- Secure payment processing with Stripe

## Development

### Adding New Features
1. Backend changes in `SERVER/server.js`
2. Frontend components in `CLIENT/src/components/`
3. Database changes in `SERVER/Gym_management.sql`

### Code Structure
```
├── CLIENT/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── admin/      # Admin dashboard components
│   │   │   ├── auth/       # Authentication components
│   │   │   ├── member/     # Member portal components
│   │   │   └── ui/         # Reusable UI components
│   │   └── App.jsx         # Main app component
├── SERVER/                 # Node.js backend
│   ├── server.js           # Main server file
│   ├── Gym_management.sql  # Database schema
│   └── package.json        # Dependencies
└── README.md              # Documentation
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.