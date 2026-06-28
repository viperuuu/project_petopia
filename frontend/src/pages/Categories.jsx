import { useState, useEffect } from 'react';
import { getCategories } from '../services/api';
import { useNavigate } from 'react-router-dom';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (error) {
        console.error('Failed to fetch categories');
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  return (
    <div className="min-h-screen bg-cream py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-extrabold text-brown mb-4 text-center">Shop by Category</h1>
        <p className="text-gray-500 text-center max-w-2xl mx-auto mb-12">
          Find exactly what you need for your furry friends. Explore our wide range of products categorized just for you.
        </p>
        
        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading categories...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {categories.map((category) => (
              <div 
                key={category._id} 
                onClick={() => navigate('/shop')}
                className="bg-white rounded-3xl p-6 shadow-lg shadow-sage/5 hover:-translate-y-2 transition-transform cursor-pointer border border-sage/10 text-center"
              >
                <div className="w-24 h-24 mx-auto bg-sage/10 rounded-full flex items-center justify-center mb-6 overflow-hidden">
                  <img src={category.image} alt={category.name} className="w-full h-full object-cover" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">{category.name}</h3>
                <p className="text-gray-500 line-clamp-2">{category.description}</p>
                <div className="mt-6 text-sage font-bold group-hover:text-brown transition-colors">
                  Explore Products &rarr;
                </div>
              </div>
            ))}

            {categories.length === 0 && (
              <div className="col-span-full text-center py-20 text-gray-500 bg-white rounded-3xl shadow-sm border border-sage/10">
                No categories found. Admin needs to add some!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Categories;
