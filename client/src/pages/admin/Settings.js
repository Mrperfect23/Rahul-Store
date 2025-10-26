import React from 'react';
import { Settings as SettingsIcon, CreditCard, Mail, Shield } from 'lucide-react';

const Settings = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Settings</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <CreditCard size={24} />
            Payment Gateways
          </h2>
          <p className="text-gray-600 dark:text-gray-400">Configure Stripe, Razorpay, and PayPal settings</p>
        </div>
        
        <div className="card">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Mail size={24} />
            Email Settings
          </h2>
          <p className="text-gray-600 dark:text-gray-400">Configure email notifications and templates</p>
        </div>
        
        <div className="card">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Shield size={24} />
            Security
          </h2>
          <p className="text-gray-600 dark:text-gray-400">Manage security and authentication settings</p>
        </div>
        
        <div className="card">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <SettingsIcon size={24} />
            General
          </h2>
          <p className="text-gray-600 dark:text-gray-400">Site settings, branding, and preferences</p>
        </div>
      </div>
    </div>
  );
};

export default Settings;
