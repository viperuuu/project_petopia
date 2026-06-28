import { useState, useEffect } from 'react';
import { FiDollarSign, FiShoppingBag, FiUsers, FiPackage } from 'react-icons/fi';
import { getDashboardStats } from '../../services/api';
import useAuthStore from '../../store/authStore';

const StatCard = ({ title, value, icon, color }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-sage/10 flex items-center space-x-4">
    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    recentOrders: []
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats(user.token);
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch dashboard stats', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user.token]);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Revenue" 
          value={`Rp ${stats.totalRevenue.toLocaleString('id-ID')}`} 
          icon={<FiDollarSign className="w-6 h-6 text-white" />} 
          color="bg-sage"
        />
        <StatCard 
          title="Orders" 
          value={stats.totalOrders} 
          icon={<FiShoppingBag className="w-6 h-6 text-white" />} 
          color="bg-blue-500"
        />
        <StatCard 
          title="Customers" 
          value={stats.totalCustomers} 
          icon={<FiUsers className="w-6 h-6 text-white" />} 
          color="bg-orange-500"
        />
        <StatCard 
          title="Products" 
          value={stats.totalProducts} 
          icon={<FiPackage className="w-6 h-6 text-white" />} 
          color="bg-purple-500"
        />
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-sage/10">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="py-3 px-4 text-sm font-semibold text-gray-600">Order ID</th>
                <th className="py-3 px-4 text-sm font-semibold text-gray-600">Customer</th>
                <th className="py-3 px-4 text-sm font-semibold text-gray-600">Date</th>
                <th className="py-3 px-4 text-sm font-semibold text-gray-600">Total</th>
                <th className="py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-gray-500">No recent orders.</td>
                </tr>
              ) : (
                stats.recentOrders.map((order) => (
                  <tr key={order._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-800 font-medium">#{order._id.substring(order._id.length - 6).toUpperCase()}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{order.user?.name || 'Unknown'}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {new Date(order.createdAt).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-800 font-medium">Rp {order.totalPrice.toLocaleString('id-ID')}</td>
                    <td className="py-3 px-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        order.orderStatus === 'completed' || order.isDelivered ? 'bg-green-100 text-green-800' : 
                        order.isPaid ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {order.isDelivered ? 'Completed' : order.isPaid ? 'Paid' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
