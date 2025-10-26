import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import { motion } from 'framer-motion';

const ProductCard = ({ product, onAddToCart }) => {
  const discount = product.originalPrice > 0 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card hover:shadow-xl transition-shadow duration-300 group"
    >
      <Link to={`/products/${product._id}`}>
        <div className="relative overflow-hidden rounded-lg mb-4 aspect-video bg-gray-200 dark:bg-gray-700">
          {product.thumbnail ? (
            <img
              src={product.thumbnail}
              alt={product.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-gray-400 text-4xl">📦</span>
            </div>
          )}
          {discount > 0 && (
            <span className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-md text-sm font-bold">
              -{discount}%
            </span>
          )}
          {product.isFeatured && (
            <span className="absolute top-2 left-2 bg-primary-600 text-white px-2 py-1 rounded-md text-sm font-bold">
              Featured
            </span>
          )}
        </div>
      </Link>

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-md capitalize">
            {product.category}
          </span>
          {product.rating > 0 && (
            <div className="flex items-center gap-1">
              <Star size={14} className="fill-yellow-400 text-yellow-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {product.rating.toFixed(1)}
              </span>
            </div>
          )}
        </div>

        <Link to={`/products/${product._id}`}>
          <h3 className="font-semibold text-lg text-gray-900 dark:text-white line-clamp-2 hover:text-primary-600 dark:hover:text-primary-400">
            {product.title}
          </h3>
        </Link>

        {product.shortDescription && (
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
            {product.shortDescription}
          </p>
        )}

        <div className="flex items-center justify-between pt-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice > 0 && (
                <span className="text-sm text-gray-500 line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {product.salesCount} sales
            </p>
          </div>

          <button
            onClick={(e) => {
              e.preventDefault();
              onAddToCart(product._id);
            }}
            className="p-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
            title="Add to cart"
          >
            <ShoppingCart size={20} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
