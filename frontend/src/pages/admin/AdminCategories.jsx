import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { getCategories, createCategory, deleteCategory } from '../../services/api';
import useAuthStore from '../../store/authStore';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuthStore();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '/placeholder-category.png'
  });

  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories');
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createCategory(formData, user.token);
      setShowModal(false);
      setFormData({ name: '', description: '', image: '/placeholder-category.png' });
      fetchCategories();
    } catch (error) {
      console.error(error);
      alert('Failed to add category');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm('Are you sure you want to delete this category?')) {
      try {
        await deleteCategory(id, user.token);
        fetchCategories();
      } catch (error) {
        console.error(error);
        alert('Failed to delete category');
      }
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Categories Management</h2>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-sage text-white px-4 py-2 rounded-lg flex items-center space-x-2 shadow-md shadow-sage/30 hover:bg-opacity-90"
        >
          <FiPlus />
          <span>Add Category</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-sage/10 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-sage/5 border-b border-sage/10">
              <th className="py-4 px-6 text-sm font-semibold text-gray-600">Category</th>
              <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td colSpan="2" className="py-8 text-center text-gray-500">No categories found. Add one!</td>
              </tr>
            ) : (
              categories.map((category) => (
                <tr key={category._id} className="border-b border-sage/5 hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded bg-cream overflow-hidden">
                        <img src={category.image} alt={category.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">{category.name}</p>
                        <p className="text-xs text-gray-500 line-clamp-1">{category.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-center space-x-3">
                      <button className="text-blue-500 hover:text-blue-700 bg-blue-50 p-2 rounded-lg transition-colors">
                        <FiEdit2 />
                      </button>
                      <button 
                        onClick={() => handleDelete(category._id)}
                        className="text-red-500 hover:text-red-700 bg-red-50 p-2 rounded-lg transition-colors"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Category Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-sage/10 flex justify-between items-center bg-cream">
              <h3 className="font-bold text-lg text-brown">Add New Category</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-800 text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:ring-2 focus:ring-sage" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} required className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:ring-2 focus:ring-sage" rows="3"></textarea>
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                <button type="submit" disabled={loading} className="px-6 py-2 bg-sage text-white font-bold rounded-lg shadow-md hover:bg-opacity-90 transition-colors">
                  {loading ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
