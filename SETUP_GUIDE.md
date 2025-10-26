# Rahul Store - Complete Setup Guide

## 🚀 Quick Start

### Prerequisites
- Node.js v16+ installed
- MongoDB Atlas account (free tier works)
- Git installed
- Code editor (VS Code recommended)

### Step 1: Install Dependencies

```bash
# Install root dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

### Step 2: Configure Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB Atlas - REQUIRED
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/rahul-store?retryWrites=true&w=majority

# JWT Secret - REQUIRED (generate a random string)
JWT_SECRET=your_super_secret_jwt_key_min_32_characters_long
JWT_EXPIRE=7d

# Email (Optional for testing, required for production)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
EMAIL_FROM=Rahul Store <rahul123@gmail.com>

# Payment Gateways (Optional for testing)
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_key
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
PAYPAL_CLIENT_ID=your_client_id
PAYPAL_CLIENT_SECRET=your_client_secret

# URLs
CLIENT_URL=http://localhost:3000
```

### Step 3: Set Up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster (M0 Free tier)
4. Click "Connect" → "Connect your application"
5. Copy the connection string
6. Replace `<password>` with your database password
7. Paste into `.env` as `MONGODB_URI`

### Step 4: Run the Application

```bash
# Development mode (runs both frontend and backend)
npm run dev
```

This will start:
- Backend API: http://localhost:5000
- Frontend: http://localhost:3000

### Step 5: Create Admin Account

**Option A: Using MongoDB Compass or Atlas**

1. Connect to your database
2. Go to `rahul-store` database → `users` collection
3. Insert this document:

```json
{
  "name": "Admin",
  "email": "admin@rahulstore.com",
  "password": "$2a$10$YourHashedPasswordHere",
  "role": "admin",
  "isActive": true,
  "purchasedProducts": [],
  "createdAt": { "$date": "2024-01-01T00:00:00.000Z" }
}
```

**Option B: Register and manually change role**

1. Register a new account at http://localhost:3000/register
2. In MongoDB, find your user and change `role` from `"user"` to `"admin"`

**Option C: Use bcrypt to hash password**

```javascript
// Run this in Node.js console
const bcrypt = require('bcryptjs');
const hash = bcrypt.hashSync('Admin@123', 10);
console.log(hash);
// Use this hash in the password field
```

## 📱 Access Points

- **User Frontend**: http://localhost:3000
- **Admin Panel**: http://localhost:3000/admin/login
- **API**: http://localhost:5000/api

## 🧪 Testing the Application

### Test User Flow
1. Register at `/register`
2. Browse products at `/products`
3. Add products to cart
4. Checkout (use test payment)
5. View orders at `/orders`
6. Download products at `/downloads`

### Test Admin Flow
1. Login at `/admin/login`
2. View dashboard
3. Manage products
4. View orders
5. Manage users
6. Create coupons

## 🔧 Common Issues & Solutions

### Issue: MongoDB Connection Failed
**Solution**: 
- Check your connection string
- Ensure IP is whitelisted in MongoDB Atlas
- Verify username/password

### Issue: Port Already in Use
**Solution**:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Change port in .env
PORT=5001
```

### Issue: Module Not Found
**Solution**:
```bash
# Clean install
rm -rf node_modules client/node_modules
npm run install-all
```

### Issue: CORS Errors
**Solution**: Ensure `CLIENT_URL` in `.env` matches your frontend URL

## 📦 Production Deployment

### Backend (Railway/Render/Heroku)

1. Push code to GitHub
2. Connect repository to hosting platform
3. Set environment variables
4. Deploy

### Frontend (Vercel/Netlify)

```bash
cd client
npm run build
# Deploy the build folder
```

### Environment Variables for Production

Update these in your hosting platform:
- `NODE_ENV=production`
- `MONGODB_URI` (production database)
- `CLIENT_URL` (production frontend URL)
- All payment gateway keys (live keys, not test)
- Email credentials

## 🎨 Customization

### Change Branding
- Update logo in `client/public/`
- Modify colors in `client/tailwind.config.js`
- Edit site name in `client/public/index.html`

### Add New Product Categories
Edit `server/models/Product.js`:
```javascript
category: {
  enum: ['ebooks', 'courses', 'software', 'templates', 'graphics', 'audio', 'video', 'other', 'YOUR_NEW_CATEGORY']
}
```

### Modify Tax Rate
Edit `.env`:
```env
GST_RATE=18  # Change to your tax rate
```

## 📚 API Documentation

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `POST /api/auth/forgot-password` - Request reset
- `POST /api/auth/reset-password/:token` - Reset password

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create (Admin)
- `PUT /api/products/:id` - Update (Admin)
- `DELETE /api/products/:id` - Delete (Admin)

### Cart
- `GET /api/cart` - Get cart
- `POST /api/cart` - Add to cart
- `DELETE /api/cart/:productId` - Remove from cart

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get single order

### Admin
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/users` - Get all users
- `GET /api/admin/orders` - Get all orders

## 🔒 Security Checklist

- [x] Passwords hashed with bcrypt
- [x] JWT authentication
- [x] Rate limiting enabled
- [x] Helmet.js security headers
- [x] CORS configured
- [x] Input validation
- [ ] Enable HTTPS in production
- [ ] Set secure cookie flags
- [ ] Configure CSP headers
- [ ] Regular security audits

## 📞 Support

For issues or questions:
- Check `IMPLEMENTATION_GUIDE.md`
- Review API routes in `server/routes/`
- Check browser console for errors
- Review server logs

## 🎉 You're All Set!

Your Rahul Store marketplace is ready to use. Start by:
1. Creating some test products
2. Testing the checkout flow
3. Customizing the design
4. Adding your payment gateway credentials
5. Deploying to production

Happy selling! 🚀
