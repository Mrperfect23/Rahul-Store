import React, { useState } from 'react';
import { Mail, MessageSquare, Send } from 'lucide-react';
import { supportAPI } from '../utils/api';
import toast from 'react-hot-toast';

const Support = () => {
  const [formData, setFormData] = useState({ subject: '', category: 'general', priority: 'medium', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await supportAPI.createTicket(formData);
      toast.success('Support ticket created!');
      setFormData({ subject: '', category: 'general', priority: 'medium', message: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Support</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="card">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <MessageSquare size={24} />
            Contact Us
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Subject</label>
              <input type="text" required value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} className="input-field" placeholder="Brief description of your issue" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="input-field">
                <option value="general">General</option>
                <option value="technical">Technical</option>
                <option value="billing">Billing</option>
                <option value="product">Product</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Priority</label>
              <select value={formData.priority} onChange={(e) => setFormData({ ...formData, priority: e.target.value })} className="input-field">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Message</label>
              <textarea required value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} rows={6} className="input-field" placeholder="Describe your issue in detail..." />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              <Send size={20} />
              {loading ? 'Sending...' : 'Submit Ticket'}
            </button>
          </form>
        </div>
        <div>
          <div className="card mb-6">
            <h2 className="text-xl font-semibold mb-4">Contact Information</h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail size={20} className="text-primary-600" />
                <span>support@ybtdigital.com</span>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">FAQ</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-1">How do I download my products?</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">After purchase, go to Orders and click Download on your order.</p>
              </div>
              <div>
                <h3 className="font-medium mb-1">What payment methods do you accept?</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">We accept Stripe, Razorpay, and PayPal.</p>
              </div>
              <div>
                <h3 className="font-medium mb-1">Can I get a refund?</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Contact support within 7 days for refund requests.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Support;
