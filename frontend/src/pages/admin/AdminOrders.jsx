import { useState, useEffect } from 'react';
import { getOrders, updateOrderStatus } from '../../services/api';
import useAuthStore from '../../store/authStore';
import ChatBox from '../../components/Chat/ChatBox';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const fetchOrders = async () => {
    try {
      const data = await getOrders(user.token);
      setOrders(data);
    } catch (error) {
      console.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user.token]);

  const handleUpdateStatus = async (orderId) => {
    setUpdatingOrderId(orderId);
    try {
      await updateOrderStatus(orderId, user.token);
      await fetchOrders(); // Refresh orders after update
      alert('Status pesanan berhasil diperbarui menjadi Selesai!');
    } catch (error) {
      alert('Gagal memperbarui status pesanan');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Orders Management</h2>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-sage/10 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading orders...</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-sage/5 border-b border-sage/10">
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Order ID</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Customer</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Date</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Total</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Status</th>
                <th className="py-4 px-6 text-sm font-semibold text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-gray-500">No orders found.</td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order._id} className="border-b border-sage/5 hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6 text-sm font-medium text-gray-800">
                      #{order._id.substring(order._id.length - 6).toUpperCase()}
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-sm font-bold text-gray-800">{order.user?.name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{order.user?.email}</p>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600">
                      {new Date(order.createdAt).toLocaleDateString('id-ID')}
                    </td>
                    <td className="py-4 px-6 text-sm font-bold text-sage">
                      Rp {order.totalPrice.toLocaleString('id-ID')}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col gap-1">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold w-fit ${order.isPaid ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {order.isPaid ? 'Paid' : 'Unpaid'}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold w-fit ${order.isDelivered ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                          {order.isDelivered ? 'Selesai' : 'Diproses'}
                        </span>
                        <span className="text-xs text-gray-500 mt-1 font-medium">
                          {order.shippingMethod === 'pickup' ? 'Ambil Sendiri' : 'Di Antar'}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {!order.isDelivered && order.shippingMethod === 'pickup' ? (
                        <button
                          onClick={() => handleUpdateStatus(order._id)}
                          disabled={updatingOrderId === order._id}
                          className="bg-sage hover:bg-opacity-90 text-white text-xs font-bold px-3 py-2 rounded-lg shadow-sm transition-colors block mb-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {updatingOrderId === order._id ? 'Memproses...' : 'Pesanan Telah Diambil'}
                        </button>
                      ) : !order.isDelivered && order.shippingMethod === 'delivery' ? (
                        <span className="text-xs text-gray-400 italic block mb-2">Menunggu pembeli</span>
                      ) : null}
                      
                      {order.isPaid && (
                        <ChatBox 
                          orderId={order._id}
                        />
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
