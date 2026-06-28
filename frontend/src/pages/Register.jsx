import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerCall } from '../services/api';
import useAuthStore from '../store/authStore';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    setLoading(true);
    setError('');
    try {
      const data = await registerCall({
        name: formData.name,
        username: formData.username,
        email: formData.email,
        password: formData.password
      });
      setUser(data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white p-8 rounded-2xl shadow-xl shadow-sage/5 border border-sage/10 w-full max-w-lg">
        <h2 className="text-2xl font-bold text-center text-brown mb-6">Create a Petopia Account</h2>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 text-sm">{error}</div>}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sage" placeholder="John Doe" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input type="text" name="username" value={formData.username} onChange={handleChange} required className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sage" placeholder="johndoe123" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sage" placeholder="john@example.com" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sage" placeholder="••••••••" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
              <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sage" placeholder="••••••••" />
            </div>
          </div>
          <button type="submit" disabled={loading} className={`w-full bg-sage text-white font-bold py-3 rounded-lg hover:bg-opacity-90 transition-all shadow-md shadow-sage/30 mt-6 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <div className="mt-6 text-center text-sm text-gray-600">
          Already have an account? <Link to="/login" className="text-sage font-bold hover:underline">Login</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
