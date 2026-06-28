import { useState, useEffect } from 'react';
import { getUsers } from '../../services/api';
import useAuthStore from '../../store/authStore';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const data = await getUsers(user.token);
        // Filter only customers
        setCustomers(data.filter(u => u.role === 'CUSTOMER'));
      } catch (error) {
        console.error('Failed to fetch customers');
      }
    };
    fetchCustomers();
  }, [user.token]);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Customers Management</h2>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-sage/10 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-sage/5 border-b border-sage/10">
              <th className="py-4 px-6 text-sm font-semibold text-gray-600">Name</th>
              <th className="py-4 px-6 text-sm font-semibold text-gray-600">Email</th>
              <th className="py-4 px-6 text-sm font-semibold text-gray-600">Joined Date</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan="3" className="py-8 text-center text-gray-500">No customers found.</td>
              </tr>
            ) : (
              customers.map((customer) => (
                <tr key={customer._id} className="border-b border-sage/5 hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-cream text-brown border border-sage/20 flex items-center justify-center font-bold">
                        {customer.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">{customer.name}</p>
                        <p className="text-xs text-gray-500">{customer.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600">{customer.email}</td>
                  <td className="py-4 px-6 text-sm text-gray-600">
                    {new Date(customer.createdAt).toLocaleDateString('id-ID')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCustomers;
