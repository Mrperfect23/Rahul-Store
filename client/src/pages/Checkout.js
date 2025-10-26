import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Tag } from 'lucide-react';
import { cartAPI, orderAPI, paymentAPI } from '../utils/api';
import { useCartStore } from '../store/cartStore';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

const Checkout = () => {
  const [cart, setCartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('stripe');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const { clearCart } = useCartStore();
  const navigate = useNavigate();

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const response = await cartAPI.get();
      if (!response.data.data || response.data.data.items.length === 0) {
        navigate('/cart');
        return;
      }
      setCartData(response.data.data);
    } catch (error) {
      toast.error('Failed to load cart');
      navigate('/cart');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }
    try {
      const response = await paymentAPI.verifyCoupon({ code: couponCode, subtotal });
      setDiscount(response.data.data.discount);
      setAppliedCoupon(response.data.data);
      toast.success('Coupon applied successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid coupon code');
      setDiscount(0);
      setAppliedCoupon(null);
    }
  };

  const handleCheckout = async () => {
    setProcessing(true);
    try {
      const orderData = {
        items: cart.items.map(item => ({ product: item.product._id })),
        paymentMethod,
        paymentId: 'test_' + Date.now(),
        transactionId: 'txn_' + Date.now(),
        couponCode: appliedCoupon ? couponCode : ''
      };
      
      const response = await orderAPI.create(orderData);
      clearCart();
      toast.success('Order placed successfully!');
      navigate(`/orders/${response.data.data._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Checkout failed');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="py-20"><Loader size="lg" /></div>;
  if (!cart) return null;

  const subtotal = cart.items.reduce((sum, item) => sum + item.product.price, 0);
  const tax = ((subtotal - discount) * 0.18);
  const total = subtotal - discount + tax;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Payment & Coupon */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              Order Items
            </h2>
            <div className="space-y-3">
              {cart.items.map((item) => (
                <div key={item.product._id} className="flex items-center gap-4 pb-3 border-b border-gray-200 dark:border-gray-700 last:border-0">
                  <img
                    src={item.product.thumbnail}
                    alt={item.product.title}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium line-clamp-1">{item.product.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                      {item.product.category}
                    </p>
                  </div>
                  <span className="font-semibold">${item.product.price.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <CreditCard size={24} />
              Payment Method
            </h2>
            <div className="space-y-3">
              {[
                { value: 'stripe', label: 'Stripe', desc: 'Credit/Debit Card' },
                { value: 'razorpay', label: 'Razorpay', desc: 'UPI, Cards, Netbanking' },
                { value: 'paypal', label: 'PayPal', desc: 'PayPal Account' }
              ].map(method => (
                <label
                  key={method.value}
                  className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    paymentMethod === method.value
                      ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-primary-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={method.value}
                    checked={paymentMethod === method.value}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-4 h-4 text-primary-600"
                  />
                  <div className="flex-1">
                    <p className="font-medium">{method.label}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{method.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Coupon Code */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Tag size={24} />
              Apply Coupon
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="input-field flex-1"
                disabled={appliedCoupon !== null}
              />
              {appliedCoupon ? (
                <button
                  onClick={() => {
                    setCouponCode('');
                    setDiscount(0);
                    setAppliedCoupon(null);
                    toast.success('Coupon removed');
                  }}
                  className="btn-secondary"
                >
                  Remove
                </button>
              ) : (
                <button onClick={handleApplyCoupon} className="btn-primary">
                  Apply
                </button>
              )}
            </div>
            {appliedCoupon && (
              <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <p className="text-sm text-green-800 dark:text-green-200">
                  ✓ Coupon "{appliedCoupon.code}" applied! You saved ${discount.toFixed(2)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-1">
          <div className="card sticky top-4">
            <h2 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">Order Summary</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              
              {discount > 0 && (
                <div className="flex justify-between text-green-600 dark:text-green-400">
                  <span>Discount</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Tax (GST 18%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-900 dark:text-white">Total</span>
                <span className="text-3xl font-bold text-primary-600">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={processing}
              className="btn-primary w-full text-lg py-4"
            >
              {processing ? 'Processing...' : `Pay $${total.toFixed(2)}`}
            </button>

            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-4">
              By placing this order, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
