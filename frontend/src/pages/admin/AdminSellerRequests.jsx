import { useState, useEffect } from 'react';
import { FiCheck, FiX, FiShoppingBag, FiMapPin, FiPhone } from 'react-icons/fi';
import { getSellerRequests, updateSellerStatus } from '../../services/api';
import useAuthStore from '../../store/authStore';

const AdminSellerRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  const fetchRequests = async () => {
    try {
      const data = await getSellerRequests(user.token);
      setRequests(data);
    } catch (error) {
      console.error('Failed to fetch requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [user]);

  const handleStatusUpdate = async (id, status) => {
    if (window.confirm(`Are you sure you want to ${status.toLowerCase()} this seller?`)) {
      try {
        await updateSellerStatus(id, status, user.token);
        fetchRequests(); // Refresh list
        alert(`Seller successfully ${status.toLowerCase()}!`);
      } catch (error) {
        console.error(error);
        alert('Failed to update seller status');
      }
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-500">Loading requests...</div>;

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">Seller Applications</h2>
        <p className="text-gray-500 text-sm">Review and approve customers who want to open a store.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {requests.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl p-12 text-center border border-sage/10 shadow-sm">
            <FiShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">No pending seller applications.</p>
          </div>
        ) : (
          requests.map((req) => (
            <div key={req._id} className="bg-white rounded-2xl shadow-sm border border-sage/10 overflow-hidden flex flex-col">
              <div className="p-6 flex-1">
                <div className="flex items-center justify-between mb-4">
                  <span className="bg-orange-100 text-orange-600 text-xs font-bold px-2 py-1 rounded-md">PENDING</span>
                  <span className="text-xs text-gray-400">{new Date(req.createdAt).toLocaleDateString()}</span>
                </div>
                
                <h3 className="text-lg font-bold text-gray-800 mb-1">{req.storeName}</h3>
                <p className="text-sm text-sage font-medium mb-4 flex items-center space-x-1">
                  <span>by {req.name}</span>
                </p>
                
                <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                  "{req.storeDescription}"
                </p>

                <div className="space-y-2 text-sm text-gray-500">
                  <div className="flex items-center space-x-2">
                    <FiPhone className="text-gray-400 shrink-0" />
                    <span>{req.phone || 'No phone provided'}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FiMapPin className="text-gray-400 shrink-0" />
                    <span className="line-clamp-1">{req.address || 'No address provided'}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-400">@</span>
                    <span className="truncate">{req.email}</span>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-sage/10 grid grid-cols-2 divide-x divide-sage/10 bg-gray-50">
                <button 
                  onClick={() => handleStatusUpdate(req._id, 'REJECTED')}
                  className="py-3 text-red-500 font-bold hover:bg-red-50 flex items-center justify-center space-x-1 transition-colors"
                >
                  <FiX />
                  <span>Reject</span>
                </button>
                <button 
                  onClick={() => handleStatusUpdate(req._id, 'APPROVED')}
                  className="py-3 text-green-600 font-bold hover:bg-green-50 flex items-center justify-center space-x-1 transition-colors"
                >
                  <FiCheck />
                  <span>Approve</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminSellerRequests;
