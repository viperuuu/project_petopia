import { useState, useEffect } from 'react';
import { getMyOrders, updateOrderStatus } from '../services/api';
import useAuthStore from '../store/authStore';
import { FiPackage, FiTruck, FiCheckCircle, FiMessageCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const MyOrders = () => {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      const data = await getMyOrders(user.token);
      if (Array.isArray(data)) {
        setOrders(data);
      } else {
        console.error('Expected array, got:', data);
        setOrders([]);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsReceived = async (orderId) => {
    try {
      await updateOrderStatus(orderId, user.token);
      fetchOrders(); // Refresh orders after update
    } catch (error) {
      console.error('Error updating order:', error);
      alert('Failed to update order status');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream py-16 px-4 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-sage border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-extrabold text-brown mb-8">Pesanan Saya</h1>

        {!user ? (
          <div className="bg-white p-12 rounded-3xl shadow-sm border border-sage/10 text-center">
            <h2 className="text-xl font-bold text-gray-800 mb-2">Silakan Login</h2>
            <p className="text-gray-500">Anda harus login untuk melihat pesanan Anda.</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl shadow-sm border border-sage/10 text-center">
            <FiPackage className="w-16 h-16 text-sage/30 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800 mb-2">Belum ada pesanan</h2>
            <p className="text-gray-500">Anda belum melakukan pembelian apa pun.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order._id} className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-sage/10">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-sage/10 pb-4 mb-4 gap-4">
                  <div>
                    <span className="text-sm text-gray-500">Order ID: {order._id}</span>
                    <h3 className="text-lg font-bold text-gray-800 mt-1">
                      {new Date(order.createdAt).toLocaleDateString('id-ID', {
                        year: 'numeric', month: 'long', day: 'numeric',
                      })}
                    </h3>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2 ${order.isDelivered ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-600'}`}>
                      {order.isDelivered ? <FiCheckCircle /> : <FiTruck />}
                      {order.isDelivered ? 'Selesai' : 'Diproses'}
                    </span>
                    <span className="text-sm font-medium text-sage bg-sage/10 px-3 py-1 rounded-full">
                      {order.shippingMethod === 'pickup' ? 'Ambil Sendiri' : 'Di Antar'}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center mb-4">
                  <span className="font-medium text-gray-700">
                    Status Pembayaran: <span className={order.isPaid ? "text-green-600" : "text-orange-500"}>
                      {order.isPaid ? 'Sudah Dibayar' : (order.paymentMethod === 'WhatsApp' ? 'Menunggu Verifikasi Penjual' : 'Menunggu Pembayaran')}
                    </span>
                  </span>
                  {order.isPaid && (
                    <Link 
                      to={`/messages?orderId=${order._id}`}
                      className="flex items-center gap-2 bg-sage/10 text-sage hover:bg-sage/20 px-4 py-2 rounded-xl transition-colors font-medium text-sm"
                    >
                      <FiMessageCircle /> Chat Pesanan
                    </Link>
                  )}
                </div>

                <div className="space-y-4 mb-6">
                  {order.orderItems.map((item, index) => (
                    <div key={index} className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-800">{item.name}</h4>
                        <p className="text-sm text-gray-500">{item.qty} x Rp {item.price.toLocaleString()}</p>
                      </div>
                      <div className="font-bold text-brown">
                        Rp {(item.qty * item.price).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100 gap-4">
                  <div className="text-gray-600 font-medium">
                    Total: <span className="text-xl font-bold text-brown ml-2">Rp {order.totalPrice.toLocaleString()}</span>
                  </div>
                  
                  {!order.isDelivered && order.shippingMethod === 'delivery' && (
                    <button
                      onClick={() => markAsReceived(order._id)}
                      className="w-full sm:w-auto bg-sage text-white px-6 py-2 rounded-xl font-bold hover:bg-opacity-90 transition-colors shadow-sm"
                    >
                      Pesanan Diterima
                    </button>
                  )}
                  {!order.isDelivered && order.shippingMethod === 'pickup' && (
                    <span className="text-sm text-gray-500 italic">
                      Menunggu penjual memproses pesanan
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
