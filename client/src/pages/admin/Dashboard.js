import React, { useState, useEffect } from 'react';
import { Users, Package, ShoppingCart, DollarSign, TrendingUp } from 'lucide-react';
import { adminAPI } from '../../utils/api';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await adminAPI.getDashboard();
      setData(response.data.data);
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="py-20"><Loader size="lg" /></div>;
  if (!data) return null;

  const stats = [
    { icon: Users, label: 'Total Users', value: data.stats.totalUsers, color: 'bg-blue-500' },
    { icon: Package, label: 'Total Products', value: data.stats.totalProducts, color: 'bg-green-500' },
    { icon: ShoppingCart, label: 'Total Orders', value: data.stats.totalOrders, color: 'bg-purple-500' },
    { icon: DollarSign, label: 'Total Revenue', value: `$${data.stats.totalRevenue.toFixed(2)}`, color: 'bg-yellow-500' }
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="text-white" size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Orders */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-200 dark:border-gray-700">
              <tr className="text-left">
                <th className="pb-3 font-medium">Order #</th>
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Total</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.recentOrders.slice(0, 5).map((order) => (
                <tr key={order._id} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-3">{order.orderNumber}</td>
                  <td className="py-3">{order.user?.name}</td>
                  <td className="py-3">{format(new Date(order.createdAt), 'MMM dd, yyyy')}</td>
                  <td className="py-3">${order.total.toFixed(2)}</td>
                  <td className="py-3">
                    <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 rounded text-sm capitalize">
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Products */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Top Selling Products</h2>
        <div className="space-y-3">
          {data.topProducts.map((product) => (
            <div key={product._id} className="flex items-center gap-4">
              <img src={product.thumbnail} alt={product.title} className="w-16 h-16 object-cover rounded-lg" />
              <div className="flex-1">
                <h3 className="font-medium">{product.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{product.salesCount} sales</p>
              </div>
              <span className="font-bold text-primary-600">${product.price.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
