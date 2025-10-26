const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Send email function
const sendEmail = async (options) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: options.to,
      subject: options.subject,
      html: options.html || options.text
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Email error:', error);
    throw error;
  }
};

// Email templates
const emailTemplates = {
  welcome: (name) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #4F46E5;">Welcome to Rahul Store!</h2>
      <p>Hi ${name},</p>
      <p>Thank you for joining Rahul Store. We're excited to have you on board!</p>
      <p>Start exploring our premium digital products and find exactly what you need.</p>
      <a href="${process.env.CLIENT_URL}/products" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 6px; margin-top: 16px;">Browse Products</a>
      <p style="margin-top: 24px; color: #666;">Best regards,<br>Rahul Store Team</p>
    </div>
  `,
  
  resetPassword: (name, resetUrl) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #4F46E5;">Password Reset Request</h2>
      <p>Hi ${name},</p>
      <p>You requested to reset your password. Click the button below to reset it:</p>
      <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 6px; margin-top: 16px;">Reset Password</a>
      <p style="margin-top: 24px; color: #666;">This link will expire in 1 hour.</p>
      <p style="color: #666;">If you didn't request this, please ignore this email.</p>
      <p style="margin-top: 24px; color: #666;">Best regards,<br>Rahul Store Team</p>
    </div>
  `,
  
  orderConfirmation: (name, orderNumber, items, total) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #4F46E5;">Order Confirmation</h2>
      <p>Hi ${name},</p>
      <p>Thank you for your purchase! Your order has been confirmed.</p>
      <div style="background-color: #F3F4F6; padding: 16px; border-radius: 8px; margin: 16px 0;">
        <p style="margin: 0;"><strong>Order Number:</strong> ${orderNumber}</p>
        <p style="margin: 8px 0 0 0;"><strong>Total:</strong> $${total.toFixed(2)}</p>
      </div>
      <h3>Order Items:</h3>
      <ul>
        ${items.map(item => `<li>${item.title} - $${item.price.toFixed(2)}</li>`).join('')}
      </ul>
      <p>You can download your products from your profile page.</p>
      <a href="${process.env.CLIENT_URL}/profile/orders" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 6px; margin-top: 16px;">View Order</a>
      <p style="margin-top: 24px; color: #666;">Best regards,<br>Rahul Store Team</p>
    </div>
  `
};

module.exports = { sendEmail, emailTemplates };
