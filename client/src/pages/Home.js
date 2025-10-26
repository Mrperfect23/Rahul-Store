import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Shield, Zap, Download } from 'lucide-react';
import { productAPI, cartAPI } from '../utils/api';
import { useCartStore } from '../store/cartStore';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { setCart } = useCartStore();

  useEffect(() => {
    loadFeaturedProducts();
  }, []);

  const loadFeaturedProducts = async () => {
    try {
      const response = await productAPI.getFeatured();
      setFeaturedProducts(response.data.data);
    } catch (error) {
      console.error('Failed to load featured products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId) => {
    try {
      const response = await cartAPI.add(productId);
      setCart(response.data.data);
      toast.success('Product added to cart!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add to cart');
    }
  };

  const features = [
    {
      icon: Shield,
      title: 'Secure Payments',
      description: 'Your transactions are protected with industry-standard encryption'
    },
    {
      icon: Zap,
      title: 'Instant Delivery',
      description: 'Get immediate access to your digital products after purchase'
    },
    {
      icon: Download,
      title: 'Lifetime Access',
      description: 'Download your products anytime, anywhere, forever'
    },
    {
      icon: Star,
      title: 'Premium Quality',
      description: 'Curated collection of high-quality digital products'
    }
  ];

  const testimonials = [
    {
      name: 'Kush Sharma',
      role: 'Investor',
      content: 'Investing in Rahul Store Digital made me feel part of a future-ready digital ecosystem. The teams vision and execution are truly impressive!',
      rating: 5,
      image: '/team/kush.jpg'
    },
    {
      name: 'Rahul Kumar',
      role: 'Developer',
      content: 'As the developer of Rahul Store Digital, my mission is to provide a seamless, secure, and powerful marketplace where creators and buyers connect effortlessly.',
      rating: 5,
      image: '/team/rahul.jpg'
    },
    {
      name: 'Anshu Chaudhary',
      role: 'Designer',
      content: 'Rahul Store Digital is every designers dream marketplace—full of inspiration and diverse, high-quality products. The interface and experience are top-notch!',
      rating: 5,
      image: '/team/anshu.jpg'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Premium Digital Products
              <br />
              <span className="text-primary-200">At Your Fingertips</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100 max-w-3xl mx-auto">
              Discover, purchase, and download high-quality digital products instantly.
              From ebooks to software, we've got you covered.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/products" className="btn-primary bg-white text-primary-600 hover:bg-gray-100 inline-flex items-center justify-center gap-2">
                Browse Products
                <ArrowRight size={20} />
              </Link>
              <Link to="/register" className="btn-secondary bg-primary-800 hover:bg-primary-700 text-white border-0">
                Get Started Free
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-gray-900 dark:text-white">
            Why Choose YBT Digital?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="text-center p-6 rounded-xl hover:shadow-lg transition-shadow"
                >
                  <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="text-primary-600 dark:text-primary-400" size={32} />
                  </div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 px-4 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              Featured Products
            </h2>
            <Link to="/products" className="text-primary-600 dark:text-primary-400 hover:underline font-medium flex items-center gap-2">
              View All
              <ArrowRight size={20} />
            </Link>
          </div>

          {loading ? (
            <div className="py-20">
              <Loader size="lg" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-gray-900 dark:text-white">
            Founder, Rahul Store Digital
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="card text-center"
              >
                <div className="flex justify-center mb-4">
                  <div className="w-32 h-32 rounded-full border-4 border-primary-500 shadow-lg overflow-hidden bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                    <img 
                      src={testimonial.image} 
                      alt={testimonial.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = `<span class="text-white text-4xl font-bold">${testimonial.name.charAt(0)}</span>`;
                      }}
                    />
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-4 italic">
                  "{testimonial.content}"
                </p>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-lg">
                    {testimonial.name}
                  </p>
                  <p className="text-sm text-primary-600 dark:text-primary-400 font-medium">
                    {testimonial.role}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl mb-8 text-primary-100">
            Join thousands of satisfied customers and start exploring our premium digital products today.
          </p>
          <Link to="/register" className="btn-primary bg-white text-primary-600 hover:bg-gray-100 inline-flex items-center gap-2">
            Create Free Account
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
