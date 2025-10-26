import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye, X, Upload } from 'lucide-react';
import { productAPI } from '../../utils/api';
import Loader from '../../components/Loader';
import toast from 'react-hot-toast';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    shortDescription: '',
    category: 'ebooks',
    price: '',
    originalPrice: '',
    isFeatured: false,
    isActive: true,
    thumbnail: null,
    images: [],
    downloadFiles: []
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await productAPI.getAll({ limit: 50 });
      setProducts(response.data.data);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await productAPI.delete(id);
      setProducts(products.filter(p => p._id !== id));
      toast.success('Product deleted');
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        title: product.title,
        description: product.description,
        shortDescription: product.shortDescription || '',
        category: product.category,
        price: product.price,
        originalPrice: product.originalPrice || '',
        isFeatured: product.isFeatured,
        isActive: product.isActive,
        thumbnail: null,
        images: [],
        downloadFiles: []
      });
    } else {
      setEditingProduct(null);
      setFormData({
        title: '',
        description: '',
        shortDescription: '',
        category: 'ebooks',
        price: '',
        originalPrice: '',
        isFeatured: false,
        isActive: true,
        thumbnail: null,
        images: [],
        downloadFiles: []
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setFormData({
      title: '',
      description: '',
      shortDescription: '',
      category: 'ebooks',
      price: '',
      originalPrice: '',
      isFeatured: false,
      isActive: true,
      thumbnail: null,
      images: [],
      downloadFiles: []
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      // Debug: Check what files we have
      console.log('Form Data:', {
        thumbnail: formData.thumbnail,
        images: formData.images,
        downloadFiles: formData.downloadFiles
      });

      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('shortDescription', formData.shortDescription);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('originalPrice', formData.originalPrice || 0);
      formDataToSend.append('isFeatured', formData.isFeatured);
      formDataToSend.append('isActive', formData.isActive);

      // Only append files if they exist and are valid
      if (formData.thumbnail && formData.thumbnail instanceof File && formData.thumbnail.size > 0) {
        console.log('Adding thumbnail:', formData.thumbnail.name);
        formDataToSend.append('thumbnail', formData.thumbnail);
      } else {
        console.log('No valid thumbnail to upload');
      }

      if (formData.images && formData.images.length > 0) {
        const validImages = Array.from(formData.images).filter(img => img instanceof File && img.size > 0);
        console.log('Adding images:', validImages.length);
        validImages.forEach(image => {
          formDataToSend.append('images', image);
        });
      } else {
        console.log('No valid images to upload');
      }

      if (formData.downloadFiles && formData.downloadFiles.length > 0) {
        const validFiles = Array.from(formData.downloadFiles).filter(file => file instanceof File && file.size > 0);
        console.log('Adding download files:', validFiles.length);
        validFiles.forEach(file => {
          formDataToSend.append('downloadFiles', file);
        });
      } else {
        console.log('No valid download files to upload');
      }

      if (editingProduct) {
        await productAPI.update(editingProduct._id, formDataToSend);
        toast.success('Product updated successfully!');
      } else {
        await productAPI.create(formDataToSend);
        toast.success('Product created successfully!');
      }

      handleCloseModal();
      loadProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save product');
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="py-20"><Loader size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Products</h1>
        <button onClick={() => handleOpenModal()} className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Add Product
        </button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-gray-200 dark:border-gray-700">
            <tr className="text-left">
              <th className="pb-3 font-medium">Product</th>
              <th className="pb-3 font-medium">Category</th>
              <th className="pb-3 font-medium">Price</th>
              <th className="pb-3 font-medium">Sales</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id} className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-3">
                  <div className="flex items-center gap-3">
                    <img src={product.thumbnail} alt={product.title} className="w-12 h-12 object-cover rounded" />
                    <span className="font-medium">{product.title}</span>
                  </div>
                </td>
                <td className="py-3 capitalize">{product.category}</td>
                <td className="py-3">${product.price.toFixed(2)}</td>
                <td className="py-3">{product.salesCount}</td>
                <td className="py-3">
                  <span className={`px-2 py-1 rounded text-sm ${product.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                    {product.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                      <Eye size={16} />
                    </button>
                    <button onClick={() => handleOpenModal(product)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                      <Edit size={16} />
                    </button>
                    <button onClick={() => handleDelete(product._id)} className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 rounded">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={handleCloseModal} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input-field"
                  placeholder="Product title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Short Description</label>
                <input
                  type="text"
                  value={formData.shortDescription}
                  onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                  className="input-field"
                  placeholder="Brief description (optional)"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description *</label>
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field"
                  placeholder="Detailed product description"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Category *</label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="input-field"
                  >
                    <option value="ebooks">Ebooks</option>
                    <option value="courses">Courses</option>
                    <option value="software">Software</option>
                    <option value="templates">Templates</option>
                    <option value="graphics">Graphics</option>
                    <option value="audio">Audio</option>
                    <option value="video">Video</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Price ($) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="input-field"
                    placeholder="9.99"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Original Price ($) - Optional</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.originalPrice}
                  onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                  className="input-field"
                  placeholder="19.99 (for showing discount)"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Thumbnail Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFormData({ ...formData, thumbnail: e.target.files && e.target.files.length > 0 ? e.target.files[0] : null })}
                  className="input-field"
                />
                <p className="text-xs text-gray-500 mt-1">Main product image (optional)</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Additional Images</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setFormData({ ...formData, images: e.target.files && e.target.files.length > 0 ? e.target.files : [] })}
                  className="input-field"
                />
                <p className="text-xs text-gray-500 mt-1">Multiple images for gallery (optional)</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Download Files</label>
                <input
                  type="file"
                  multiple
                  onChange={(e) => setFormData({ ...formData, downloadFiles: e.target.files && e.target.files.length > 0 ? e.target.files : [] })}
                  className="input-field"
                />
                <p className="text-xs text-gray-500 mt-1">Files customers will download after purchase (optional)</p>
              </div>

              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="w-4 h-4 text-primary-600"
                  />
                  <span className="text-sm font-medium">Featured Product</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 text-primary-600"
                  />
                  <span className="text-sm font-medium">Active</span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={uploading}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  {uploading ? (
                    <>
                      <Upload className="animate-spin" size={20} />
                      {editingProduct ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>{editingProduct ? 'Update Product' : 'Create Product'}</>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="btn-secondary"
                  disabled={uploading}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
