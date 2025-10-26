# Rahul Store - Premium Digital Product Marketplace

A fully responsive, feature-rich digital product marketplace built with React, Tailwind CSS, Express.js, and MongoDB Atlas.

## 🚀 Features

### User Features
- **Authentication**: Secure signup/login with JWT, password reset functionality
- **Product Browsing**: Advanced filtering, search, category navigation
- **Shopping Cart**: Add/remove products, apply coupons
- **Secure Checkout**: Multiple payment gateways (Stripe, Razorpay, PayPal)
- **Order Management**: View purchase history, download products
- **User Profile**: Edit personal information, manage account
- **Dark/Light Mode**: Toggle between themes
- **Responsive Design**: Mobile-first, fully adaptive layouts

### Admin Features
- **Dashboard**: Analytics, sales reports, revenue tracking
- **Product Management**: CRUD operations, file uploads, status control
- **Order Management**: View/manage orders, process refunds
- **User Management**: View users, manage access, view purchase history
- **Coupon System**: Create/manage discount codes with expiry
- **Support System**: Handle customer queries, manage FAQ
- **Settings**: Configure payments, taxes, branding, notifications

## 📦 Tech Stack

- **Frontend**: React 18, Tailwind CSS, Framer Motion, Zustand
- **Backend**: Express.js, Node.js
- **Database**: MongoDB Atlas
- **Authentication**: JWT, bcrypt
- **Payment**: Stripe, Razorpay, PayPal
- **File Upload**: Multer
- **Email**: Nodemailer

## 🛠️ Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account
- Payment gateway accounts (Stripe/Razorpay/PayPal)

### Setup Steps

1. **Clone the repository**
```bash
git clone <repository-url>
cd windsurf-project
```

2. **Install dependencies**
```bash
npm run install-all
```

3. **Configure environment variables**
```bash
cp .env.example .env
```
Edit `.env` with your configuration:
- MongoDB Atlas connection string
- JWT secret key
- Payment gateway credentials
- Email service credentials

4. **Start the development server**
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend React app on `http://localhost:3000`

## 📱 Usage

### User Flow
1. Visit homepage → Browse products
2. Sign up/Login
3. Add products to cart
4. Proceed to checkout
5. Complete payment
6. Download purchased products from profile

### Admin Flow
1. Login at `/admin/login`
2. Access dashboard
3. Manage products, orders, users
4. View analytics and reports
5. Configure settings

## 🎨 Design Features

- **Mobile View**: Native app-like experience with bottom navigation
- **Desktop View**: Professional eCommerce layout with sidebar
- **Dark Mode**: Seamless theme switching
- **Animations**: Smooth transitions using Framer Motion
- **Icons**: Lucide React icons for modern UI
- **Responsive**: Breakpoints for mobile, tablet, desktop

## 🔒 Security Features

- Password hashing with bcrypt
- JWT authentication
- Rate limiting
- Helmet.js for security headers
- Input validation
- CORS configuration
- Secure file uploads

## 📊 Payment Integration

Supports multiple payment gateways:
- **Stripe**: Credit/debit cards
- **Razorpay**: Indian payment methods
- **PayPal**: International payments

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get single order

### Cart
- `GET /api/cart` - Get user cart
- `POST /api/cart` - Add to cart
- `DELETE /api/cart/:id` - Remove from cart

## 🤝 Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 📞 Support

For support, email rahul123@gmail.com or create an issue in the repository.

## 🙏 Acknowledgments

- React team for the amazing framework
- Tailwind CSS for utility-first styling
- MongoDB for the database solution
- All open-source contributors

---

Built with ❤️ by Rahul Store Team
