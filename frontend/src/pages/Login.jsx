import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginCall } from '../services/api';
import useAuthStore from '../store/authStore';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await loginCall(email, password);
      setUser(data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl shadow-sage/5 border border-sage/10 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center text-brown mb-6">Welcome Back to Petopia</h2>
        {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 text-sm">{error}</div>}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sage" 
              placeholder="Enter your email" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sage" 
              placeholder="Enter your password" 
            />
          </div>
          <div className="flex justify-between items-center text-sm">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" className="rounded text-sage focus:ring-sage border-sage/30" />
              <span className="text-gray-600">Remember me</span>
            </label>
            <a href="#" className="text-sage font-medium hover:underline">Forgot Password?</a>
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className={`w-full bg-sage text-white font-bold py-3 rounded-lg hover:bg-opacity-90 transition-all shadow-md shadow-sage/30 mt-4 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <div className="mt-6 text-center text-sm text-gray-600">
          Don't have an account? <Link to="/register" className="text-sage font-bold hover:underline">Register</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
