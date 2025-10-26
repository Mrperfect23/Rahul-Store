import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Download, ArrowLeft } from 'lucide-react';
import { orderAPI } from '../../utils/api';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    try {
      const response = await orderAPI.getById(id);
      setOrder(response.data.data);
    } catch (error) {
      toast.error('Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (productId) => {
    try {
      const response = await orderAPI.getDownload(id, productId);
      const downloadFiles = response.data.data.downloadFiles;
      
      console.log('Download response:', response.data.data); // Debug
      console.log('Download files:', downloadFiles); // Debug
      
      if (!downloadFiles || downloadFiles.length === 0) {
        toast.error('No download files available for this product. Please contact support.');
        return;
      }

      toast.success(`Downloading ${downloadFiles.length} file(s)...`);
      
      // Download files with backend URL
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      downloadFiles.forEach((file, index) => {
        setTimeout(() => {
          const downloadUrl = `${API_URL}${file.url}`;
          console.log('Downloading from:', downloadUrl); // Debug
          const link = document.createElement('a');
          link.href = downloadUrl;
          link.download = file.name || `download-${index + 1}`;
          link.target = '_blank';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }, index * 500); // Delay each download by 500ms to avoid browser blocking
      });
    } catch (error) {
      console.error('Download error:', error); // Debug
      toast.error(error.response?.data?.message || 'Failed to get download links');
    }
  };

  if (loading) return <div className="py-20"><Loader size="lg" /></div>;
  if (!order) return <div className="text-center py-20">Order not found</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/orders" className="flex items-center gap-2 text-primary-600 hover:underline mb-6">
        <ArrowLeft size={20} />
        Back to Orders
      </Link>
      <div className="card mb-6">
        <h1 className="text-2xl font-bold mb-4">Order #{order.orderNumber}</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-600 dark:text-gray-400">Date</p>
            <p className="font-medium">{format(new Date(order.createdAt), 'MMM dd, yyyy')}</p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400">Status</p>
            <p className="font-medium capitalize">{order.status}</p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400">Payment</p>
            <p className="font-medium capitalize">{order.paymentMethod}</p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400">Total</p>
            <p className="font-bold text-lg">${order.total.toFixed(2)}</p>
          </div>
        </div>
      </div>
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Order Items</h2>
        <div className="space-y-4">
          {order.items.map((item) => (
            <div key={item.product._id} className="flex items-center gap-4 pb-4 border-b border-gray-200 dark:border-gray-700 last:border-0">
              <img src={item.thumbnail} alt={item.title} className="w-20 h-20 object-cover rounded-lg" />
              <div className="flex-1">
                <h3 className="font-medium">{item.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">${item.price.toFixed(2)}</p>
              </div>
              {order.status === 'completed' && (
                <button onClick={() => handleDownload(item.product._id)} className="btn-primary flex items-center gap-2">
                  <Download size={16} />
                  Download
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="border-t border-gray-200 dark:border-gray-700 mt-4 pt-4 space-y-2">
          <div className="flex justify-between"><span>Subtotal:</span><span>${order.subtotal.toFixed(2)}</span></div>
          {order.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount:</span><span>-${order.discount.toFixed(2)}</span></div>}
          <div className="flex justify-between"><span>Tax:</span><span>${order.tax.toFixed(2)}</span></div>
          <div className="flex justify-between font-bold text-lg"><span>Total:</span><span>${order.total.toFixed(2)}</span></div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
