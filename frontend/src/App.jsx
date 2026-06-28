import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import AdminLayout from './components/layout/AdminLayout';
import AdminRoute from './components/routing/AdminRoute';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import StoreDetail from './pages/StoreDetail';
import Categories from './pages/Categories';
import Adoption from './pages/Adoption';
import Promo from './pages/Promo';
import Login from './pages/Login';
import Register from './pages/Register';
import ApplySeller from './pages/ApplySeller';
import ChatList from './pages/ChatList';
import InfoPage from './pages/InfoPage';
import Dashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminCategories from './pages/admin/AdminCategories';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminOrders from './pages/admin/AdminOrders';
import AdminAdoptions from './pages/admin/AdminAdoptions';
import AdminPromos from './pages/admin/AdminPromos';
import StoreProfile from './pages/admin/StoreProfile';
import AdminSellerRequests from './pages/admin/AdminSellerRequests';

import MyOrders from './pages/MyOrders';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="categories" element={<Categories />} />
          <Route path="store/:id" element={<StoreDetail />} />
          <Route path="adoption" element={<Adoption />} />
          <Route path="promo" element={<Promo />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="apply-seller" element={<ApplySeller />} />
          <Route path="messages" element={<ChatList />} />
          <Route path="orders" element={<MyOrders />} />
          <Route path="contact" element={<InfoPage />} />
          <Route path="faq" element={<InfoPage />} />
          <Route path="shipping" element={<InfoPage />} />
          <Route path="returns" element={<InfoPage />} />
        </Route>

        {/* Admin/Seller Routes */}
        <Route path="/admin" element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="adoptions" element={<AdminAdoptions />} />
            <Route path="promos" element={<AdminPromos />} />
            <Route path="profile" element={<StoreProfile />} />
            <Route path="seller-requests" element={<AdminSellerRequests />} />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
