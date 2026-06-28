import { useState, useEffect } from 'react';
import { getPromos } from '../services/api';

const Promo = () => {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPromos = async () => {
      try {
        const data = await getPromos();
        setPromos(data.filter(promo => promo.is_active));
      } catch (error) {
        console.error('Failed to fetch promos');
      } finally {
        setLoading(false);
      }
    };
    fetchPromos();
  }, []);

  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(code);
    alert(`Promo code ${code} copied to clipboard!`);
  };

  return (
    <div className="min-h-screen bg-cream py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-extrabold text-brown mb-4 text-center">Special Offers</h1>
        <p className="text-gray-500 text-center max-w-2xl mx-auto mb-12">
          Don't miss out on these amazing deals for your furry friends. Use the codes below during checkout!
        </p>

        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading offers...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {promos.map((promo) => (
              <div key={promo._id} className="bg-white rounded-3xl overflow-hidden shadow-lg shadow-sage/5 flex flex-col sm:flex-row border border-sage/10 relative">
                <div className="sm:w-2/5 h-48 sm:h-auto bg-gray-100 overflow-hidden relative">
                  <img 
                    src={promo.image.startsWith('http') || promo.image.startsWith('/') ? promo.image : `${import.meta.env.VITE_API_BASE_URL || (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000')}${promo.image}`} 
                    alt="Promo" 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-0 left-0 bg-red-500 text-white font-bold px-4 py-1 rounded-br-2xl">
                    {promo.discount_percent}% OFF
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-center">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Save {promo.discount_percent}%!</h3>
                  <p className="text-gray-500 mb-6 text-sm">{promo.description}</p>
                  
                  <div className="mt-auto">
                    <p className="text-xs text-gray-400 mb-2">
                      Valid until: {new Date(promo.valid_until).toLocaleDateString('id-ID')}
                    </p>
                    <div 
                      onClick={() => copyToClipboard(promo.code)}
                      className="border-2 border-dashed border-sage bg-sage/5 text-sage font-bold py-3 px-4 rounded-xl text-center cursor-pointer hover:bg-sage hover:text-white transition-colors uppercase tracking-widest"
                      title="Click to copy"
                    >
                      {promo.code}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {promos.length === 0 && (
              <div className="col-span-full text-center py-20 text-gray-500 bg-white rounded-3xl border border-sage/10 shadow-sm">
                No active promotions at the moment. Check back soon!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Promo;
