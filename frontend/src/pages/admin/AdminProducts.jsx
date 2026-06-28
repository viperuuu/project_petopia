import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiImage } from 'react-icons/fi';
import { getProducts, createProduct, deleteProduct, updateProduct, uploadProductImage } from '../../services/api';
import useAuthStore from '../../store/authStore';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState(null); // Tracks if we are editing a product
  const { user } = useAuthStore();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Food',
    stock: '',
    image: '/placeholder-pet.png'
  });

  const fetchProducts = async () => {
    try {
      let data = await getProducts();
      if (user?.role !== 'ADMIN') {
        data = data.filter(p => p.user?._id === user._id || p.user === user._id);
      }
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products');
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const uploadFileHandler = async (e) => {
    const file = e.target.files[0];
    const formDataObj = new FormData();
    formDataObj.append('image', file);
    setUploading(true);

    try {
      // Backend URL to prepend to the image path if you don't serve it on the same port
      // We'll use the relative path, but we need the base url because Vite is on 5173 and express is on 5000.
      const imagePath = await uploadProductImage(formDataObj);
      setFormData({ ...formData, image: `${import.meta.env.VITE_API_BASE_URL || (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000')}${imagePath}` });
    } catch (error) {
      console.error(error);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      image: product.image,
    });
    setShowModal(true);
  };

  const handleAddClick = () => {
    setEditingId(null);
    setFormData({ name: '', description: '', price: '', category: 'Food', stock: '', image: '/placeholder-pet.png' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) {
        await updateProduct(editingId, formData, user.token);
      } else {
        await createProduct(formData, user.token);
      }
      setShowModal(false);
      setFormData({ name: '', description: '', price: '', category: 'Food', stock: '', image: '/placeholder-pet.png' });
      setEditingId(null);
      fetchProducts();
    } catch (error) {
      console.error(error);
      alert(editingId ? 'Failed to update product' : 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id, user.token);
        fetchProducts();
      } catch (error) {
        console.error(error);
        alert('Failed to delete product');
      }
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Products Management</h2>
        <button 
          onClick={handleAddClick}
          className="bg-sage text-white px-4 py-2 rounded-lg flex items-center space-x-2 shadow-md shadow-sage/30 hover:bg-opacity-90"
        >
          <FiPlus />
          <span>Add Product</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-sage/10 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-sage/5 border-b border-sage/10">
              <th className="py-4 px-6 text-sm font-semibold text-gray-600">Product Name</th>
              <th className="py-4 px-6 text-sm font-semibold text-gray-600">Category</th>
              <th className="py-4 px-6 text-sm font-semibold text-gray-600">Price</th>
              <th className="py-4 px-6 text-sm font-semibold text-gray-600">Stock</th>
              <th className="py-4 px-6 text-sm font-semibold text-gray-600 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-gray-500">No products found. Add one!</td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product._id} className="border-b border-sage/5 hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded bg-cream overflow-hidden">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">{product.name}</p>
                        <p className="text-xs text-gray-500 line-clamp-1">{product.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600">{product.category}</td>
                  <td className="py-4 px-6 text-sm font-medium text-sage">Rp {product.price.toLocaleString('id-ID')}</td>
                  <td className="py-4 px-6 text-sm text-gray-600">{product.stock}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-center space-x-3">
                      <button 
                        onClick={() => handleEdit(product)}
                        className="text-blue-500 hover:text-blue-700 bg-blue-50 p-2 rounded-lg transition-colors"
                      >
                        <FiEdit2 />
                      </button>
                      <button 
                        onClick={() => handleDelete(product._id)}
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

      {/* Add/Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-sage/10 flex justify-between items-center bg-cream sticky top-0 z-10">
              <h3 className="font-bold text-lg text-brown">{editingId ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-800 text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:ring-2 focus:ring-sage" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} required className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:ring-2 focus:ring-sage" rows="3"></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price (Rp)</label>
                  <input type="number" name="price" value={formData.price} onChange={handleChange} required className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:ring-2 focus:ring-sage" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                  <input type="number" name="stock" value={formData.stock} onChange={handleChange} required className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:ring-2 focus:ring-sage" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select name="category" value={formData.category} onChange={handleChange} className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:ring-2 focus:ring-sage">
                  <option value="Food">Pet Food</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Toys">Toys</option>
                  <option value="Health">Health & Wellness</option>
                  <option value="Pets">Pets for Adoption</option>
                </select>
              </div>
              
              {/* Image Upload Section */}
              <div className="border-t border-sage/10 pt-4 mt-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Product Image</label>
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden border border-gray-200">
                    <img src={formData.image.startsWith('http') || formData.image.startsWith('/') ? formData.image : `${import.meta.env.VITE_API_BASE_URL || (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000')}${formData.image}`} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <input 
                      type="file" 
                      id="image-upload" 
                      className="hidden" 
                      onChange={uploadFileHandler}
                      accept="image/*"
                    />
                    <label 
                      htmlFor="image-upload" 
                      className="cursor-pointer flex items-center justify-center space-x-2 w-full px-4 py-2 bg-cream text-sage border border-sage/30 rounded-lg font-medium hover:bg-sage/10 transition-colors"
                    >
                      <FiImage />
                      <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="pt-6 flex justify-end space-x-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                <button type="submit" disabled={loading || uploading} className="px-6 py-2 bg-sage text-white font-bold rounded-lg shadow-md hover:bg-opacity-90 transition-colors">
                  {loading ? 'Saving...' : (editingId ? 'Update Product' : 'Save Product')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
