import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiShoppingCart, FiUser, FiSearch, FiLogOut, FiMessageCircle, FiMenu, FiX } from 'react-icons/fi';
import { motion } from 'framer-motion';
import useAuthStore from '../../store/authStore';
import useCartStore from '../../store/cartStore';
import { getUnreadCount } from '../../services/api';

const Navbar = () => {
  const { user, logout } = useAuthStore();
  const cartItems = useCartStore(state => state.cartItems);
  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const navigate = useNavigate();
  const location = useLocation();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let interval;
    if (user && user.token) {
      const fetchUnread = async () => {
        try {
          const count = await getUnreadCount(user.token);
          setUnreadChatCount(count);
        } catch (error) {
          console.error('Failed to fetch unread chat count');
        }
      };
      
      fetchUnread();
      // Poll every 10 seconds
      interval = setInterval(fetchUnread, 10000);
    }
    return () => clearInterval(interval);
  }, [user, location.pathname]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md shadow-sm border-b border-sage/10 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center space-x-2">
            <img src="/logo.jpg" alt="Petopia Logo" className="h-16 md:h-20 mix-blend-multiply object-contain scale-110 origin-left" />
          </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-8">
            <Link to="/" className="text-gray-700 hover:text-sage font-medium transition-colors">Home</Link>
            <Link to="/shop" className="text-gray-700 hover:text-sage font-medium transition-colors">Shop</Link>
            <Link to="/categories" className="text-gray-700 hover:text-sage font-medium transition-colors">Categories</Link>
            <Link to="/adoption" className="text-gray-700 hover:text-sage font-medium transition-colors">Adoption</Link>
            <Link to="/promo" className="text-gray-700 hover:text-sage font-medium transition-colors">Promo</Link>
          </div>

          {/* Icons & Actions */}
          <div className="flex items-center space-x-4 md:space-x-6">
            {isSearchOpen ? (
              <form onSubmit={handleSearch} className="flex items-center">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari makanan, hewan..." 
                  className="bg-cream border border-sage/30 px-3 py-1.5 rounded-l-full focus:outline-none focus:ring-1 focus:ring-sage text-sm w-32 md:w-48"
                  autoFocus
                />
                <button type="submit" className="bg-sage text-white px-3 py-1.5 rounded-r-full hover:bg-opacity-90">
                  <FiSearch className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => setIsSearchOpen(false)} className="ml-2 text-gray-500 hover:text-red-500 text-xl leading-none">
                  &times;
                </button>
              </form>
            ) : (
              <button onClick={() => setIsSearchOpen(true)} className="text-gray-700 hover:text-sage transition-colors p-2" title="Cari produk">
                <FiSearch className="w-5 h-5" />
              </button>
            )}
            
            <Link to="/messages" className="relative text-gray-700 hover:text-sage transition-colors p-2" title="Pesan">
              <FiMessageCircle className="w-5 h-5" />
              {unreadChatCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center border-2 border-white shadow-sm">
                  {unreadChatCount > 99 ? '99+' : unreadChatCount}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative text-gray-700 hover:text-sage transition-colors p-2" title="Keranjang">
              <FiShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-sage text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            
            <div className="hidden md:flex items-center space-x-4">
              {user ? (
                <>
                  <span className="text-gray-800 font-medium">Hi, {user.name}</span>
                  {user.role === 'ADMIN' ? (
                    <Link to="/admin" className="bg-sage/10 text-sage px-4 py-2 rounded-full font-bold hover:bg-sage hover:text-white transition-colors">
                      Admin Panel
                    </Link>
                  ) : user.sellerStatus === 'APPROVED' ? (
                    <Link to="/admin" className="bg-sage/10 text-sage px-4 py-2 rounded-full font-bold hover:bg-sage hover:text-white transition-colors">
                      Toko Saya
                    </Link>
                  ) : user.sellerStatus === 'PENDING' ? (
                    <span className="bg-orange-100 text-orange-600 px-4 py-2 rounded-full font-bold text-sm cursor-not-allowed">
                      Menunggu Persetujuan
                    </span>
                  ) : (
                    <Link to="/apply-seller" className="bg-sage text-white px-4 py-2 rounded-full font-bold hover:bg-opacity-90 transition-colors shadow-md shadow-sage/30">
                      Buka Toko
                    </Link>
                  )}
                  
                  {/* My Orders Button */}
                  <Link to="/orders" className="text-gray-600 hover:text-sage font-medium">
                    Pesanan Saya
                  </Link>
                  <button onClick={handleLogout} className="text-gray-600 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50" title="Logout">
                    <FiLogOut className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="flex items-center space-x-2 text-gray-700 hover:text-sage transition-colors font-medium">
                    <FiUser className="w-5 h-5" />
                    <span>Login</span>
                  </Link>
                  <Link to="/register" className="bg-sage hover:bg-opacity-90 text-white px-5 py-2 rounded-full font-medium transition-all shadow-md shadow-sage/30">
                    Register
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden text-gray-700 hover:text-sage p-2"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-sage/10 shadow-lg px-4 py-6 flex flex-col space-y-4">
          <Link to="/" className="text-gray-700 hover:text-sage font-medium py-2">Home</Link>
          <Link to="/shop" className="text-gray-700 hover:text-sage font-medium py-2">Shop</Link>
          <Link to="/categories" className="text-gray-700 hover:text-sage font-medium py-2">Categories</Link>
          <Link to="/adoption" className="text-gray-700 hover:text-sage font-medium py-2">Adoption</Link>
          <Link to="/promo" className="text-gray-700 hover:text-sage font-medium py-2">Promo</Link>
          
          <div className="border-t border-sage/10 pt-4 flex flex-col space-y-4">
            {user ? (
              <>
                <span className="text-gray-800 font-medium py-2">Hi, {user.name}</span>
                {user.role === 'ADMIN' ? (
                  <Link to="/admin" className="bg-sage/10 text-sage px-4 py-2 rounded-full font-bold hover:bg-sage hover:text-white transition-colors text-center">
                    Admin Panel
                  </Link>
                ) : user.sellerStatus === 'APPROVED' ? (
                  <Link to="/admin" className="bg-sage/10 text-sage px-4 py-2 rounded-full font-bold hover:bg-sage hover:text-white transition-colors text-center">
                    Toko Saya
                  </Link>
                ) : user.sellerStatus === 'PENDING' ? (
                  <span className="bg-orange-100 text-orange-600 px-4 py-2 rounded-full font-bold text-sm text-center cursor-not-allowed">
                    Menunggu Persetujuan
                  </span>
                ) : (
                  <Link to="/apply-seller" className="bg-sage text-white px-4 py-2 rounded-full font-bold hover:bg-opacity-90 transition-colors text-center">
                    Buka Toko
                  </Link>
                )}
                <Link to="/orders" className="text-gray-700 hover:text-sage font-medium py-2">
                  Pesanan Saya
                </Link>
                <button onClick={handleLogout} className="text-red-500 hover:bg-red-50 py-2 rounded-lg flex items-center justify-center space-x-2 w-full font-medium transition-colors">
                  <FiLogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="flex items-center justify-center space-x-2 text-gray-700 hover:text-sage font-medium py-2 border border-gray-200 rounded-full">
                  <FiUser className="w-5 h-5" />
                  <span>Login</span>
                </Link>
                <Link to="/register" className="bg-sage text-white px-5 py-2 rounded-full font-medium text-center shadow-md shadow-sage/30">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
