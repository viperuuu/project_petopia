import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiHome, FiPackage, FiGrid, FiUsers, FiShoppingBag, FiLogOut, FiHeart, FiTag, FiInbox, FiUser } from 'react-icons/fi';
import useAuthStore from '../../store/authStore';

const AdminLayout = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const allMenuItems = [
    { name: 'Dashboard', path: '/admin', icon: <FiHome className="w-5 h-5" /> },
    { name: 'Seller Requests', path: '/admin/seller-requests', icon: <FiInbox className="w-5 h-5" />, adminOnly: true },
    { name: 'Products', path: '/admin/products', icon: <FiPackage className="w-5 h-5" /> },
    { name: 'Orders', path: '/admin/orders', icon: <FiShoppingBag className="w-5 h-5" /> },
    { name: 'Adoptions', path: '/admin/adoptions', icon: <FiHeart className="w-5 h-5" /> },
    { name: 'Categories', path: '/admin/categories', icon: <FiGrid className="w-5 h-5" />, adminOnly: true },
    { name: 'Customers', path: '/admin/customers', icon: <FiUsers className="w-5 h-5" />, adminOnly: true },
    { name: 'Promos', path: '/admin/promos', icon: <FiTag className="w-5 h-5" />, adminOnly: true },
    { name: 'Store Profile', path: '/admin/profile', icon: <FiUser className="w-5 h-5" /> },
  ];

  const menuItems = allMenuItems.filter(item => user?.role === 'ADMIN' || !item.adminOnly);

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg shadow-sage/10 flex flex-col fixed h-full z-10">
        <div className="h-20 flex items-center px-6 border-b border-sage/10">
          <Link to="/" className="flex items-center space-x-2">
            <img src="/logo.jpg" alt="Petopia Logo" className="h-10 mix-blend-multiply" />
            <span className="text-xs font-bold text-gray-500 mt-1 uppercase">{user?.role === 'ADMIN' ? 'Admin' : 'Seller'}</span>
          </Link>
        </div>
        
        <div className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive ? 'bg-sage text-white font-medium shadow-md shadow-sage/20' : 'text-gray-600 hover:bg-sage/10 hover:text-sage'
                }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            )
          })}
        </div>

        <div className="p-4 border-t border-sage/10">
          <div className="flex items-center space-x-3 px-4 py-3 mb-2 bg-sage/5 rounded-lg border border-sage/20">
             <div className="w-8 h-8 rounded-full bg-sage text-white flex items-center justify-center font-bold">
               {user?.name?.charAt(0).toUpperCase()}
             </div>
             <div className="overflow-hidden">
               <p className="text-sm font-bold text-brown truncate">{user?.name}</p>
               <p className="text-xs text-gray-500 truncate">{user?.role}</p>
             </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          >
            <FiLogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 flex flex-col">
        {/* Top Header */}
        <header className="h-20 bg-white shadow-sm border-b border-sage/10 flex items-center justify-between px-8 sticky top-0 z-10">
          <h1 className="text-xl font-bold text-gray-800 capitalize">
            {location.pathname === '/admin' ? 'Dashboard Overview' : location.pathname.split('/')[2]}
          </h1>
          <Link to="/" className="text-sm font-bold bg-sage text-white px-4 py-2 rounded-lg hover:bg-opacity-90 transition-colors shadow-sm flex items-center gap-2">
            View Live Website
          </Link>
        </header>

        {/* Page Content */}
        <div className="p-8 flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
