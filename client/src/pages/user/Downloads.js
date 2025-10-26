import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { userAPI } from '../../utils/api';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const Downloads = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPurchasedProducts();
  }, []);

  const loadPurchasedProducts = async () => {
    try {
      const response = await userAPI.getPurchasedProducts();
      setProducts(response.data.data);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (file) => {
    const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    const downloadUrl = `${API_URL}${file.url}`;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = file.name || 'download';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Downloading file...');
  };

  if (loading) return <div className="py-20"><Loader size="lg" /></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">My Downloads</h1>
      {products.length === 0 ? (
        <div className="text-center py-20">
          <Download size={64} className="mx-auto text-gray-400 mb-4" />
          <p className="text-xl text-gray-600 dark:text-gray-400">No purchased products yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((item) => (
            <div key={item.product._id} className="card">
              <img src={item.product.thumbnail} alt={item.product.title} className="w-full h-48 object-cover rounded-lg mb-4" />
              <h3 className="font-semibold text-lg mb-2">{item.product.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 capitalize">{item.product.category}</p>
              {item.product.downloadFiles && item.product.downloadFiles.length > 0 ? (
                <div className="space-y-2">
                  {item.product.downloadFiles.map((file, idx) => (
                    <button 
                      key={idx} 
                      onClick={() => handleDownload(file)}
                      className="btn-primary w-full flex items-center justify-center gap-2 text-sm"
                    >
                      <Download size={16} />
                      {file.name || `Download File ${idx + 1}`}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No download files available</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Downloads;
