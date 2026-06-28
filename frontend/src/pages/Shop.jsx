import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FiMessageCircle, FiShoppingBag } from 'react-icons/fi';
import { getProducts } from '../services/api';
import useCartStore from '../store/cartStore';

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const addToCart = useCartStore(state => state.addToCart);
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        console.error('Failed to fetch products');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    alert(`${product.name} added to cart!`);
  };

  const filteredProducts = products.filter(product => {
    if (!searchQuery) return true;
    const lowerQuery = searchQuery.toLowerCase();
    return (
      product.name?.toLowerCase().includes(lowerQuery) || 
      product.description?.toLowerCase().includes(lowerQuery) ||
      product.category?.toLowerCase().includes(lowerQuery)
    );
  });

  return (
    <div className="min-h-screen bg-cream py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-extrabold text-brown mb-8 text-center">
          {searchQuery ? `Search Results for "${searchQuery}"` : 'Shop Our Products'}
        </h1>
        
        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading products...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {filteredProducts.map((product) => (
              <div key={product._id} className="bg-white rounded-2xl shadow-lg shadow-sage/5 overflow-hidden flex flex-col transition-transform hover:-translate-y-1">
                <div className="h-48 bg-gray-100 overflow-hidden">
                  <img 
                    src={product.image?.startsWith('http') ? product.image : `${import.meta.env.VITE_API_BASE_URL || (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000')}${product.image?.startsWith('/') ? '' : '/'}${product.image}`} 
                    alt={product.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <span className="text-xs font-bold text-sage uppercase tracking-wider">{product.category}</span>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        if (product.user?._id) navigate(`/store/${product.user._id}`);
                      }}
                      className="text-[10px] font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full flex items-center gap-1 truncate max-w-[120px] hover:bg-sage/20 hover:text-sage transition-colors cursor-pointer" 
                      title={product.user?.storeName || product.user?.name || 'Toko Petopia'}
                    >
                      {product.user?.storeLogo ? (
                        <img 
                          src={product.user.storeLogo?.startsWith('http') ? product.user.storeLogo : `${import.meta.env.VITE_API_BASE_URL || (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000')}${product.user.storeLogo?.startsWith('/') ? '' : '/'}${product.user.storeLogo}`} 
                          alt="Store" 
                          className="w-4 h-4 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <FiShoppingBag className="w-3 h-3 shrink-0" />
                      )}
                      <span className="truncate">{product.user?.storeName || product.user?.name || 'Toko Petopia'}</span>
                    </button>
                  </div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-1">{product.name}</h3>
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2 flex-1">{product.description}</p>
                  <div className="flex flex-col gap-2 mt-auto pt-4 border-t border-gray-100">
                    <span className="text-lg font-extrabold text-brown">Rp {product.price.toLocaleString('id-ID')}</span>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => navigate(`/messages?productId=${product._id}`)}
                        className="flex-1 bg-sage/10 text-sage px-3 py-2 rounded-lg font-bold text-sm hover:bg-sage/20 flex items-center justify-center gap-1 transition-colors"
                      >
                        <FiMessageCircle /> Tanya
                      </button>
                      <button 
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock === 0}
                        className="flex-1 bg-sage text-white px-3 py-2 rounded-lg font-bold text-sm hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {product.stock === 0 ? 'Habis' : '+ Cart'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {filteredProducts.length === 0 && (
              <div className="col-span-full text-center py-20 text-gray-500">
                {searchQuery ? 'No products found matching your search.' : 'No products available at the moment.'}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Shop;
