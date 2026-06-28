import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiMessageCircle, FiShoppingBag, FiMapPin, FiPhone, FiArrowLeft } from 'react-icons/fi';
import { getStoreProfile, getProducts } from '../services/api';
import useCartStore from '../store/cartStore';

const StoreDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const addToCart = useCartStore(state => state.addToCart);

  useEffect(() => {
    const fetchStoreData = async () => {
      try {
        setLoading(true);
        // Fetch store profile and all products in parallel
        const [storeData, allProducts] = await Promise.all([
          getStoreProfile(id),
          getProducts()
        ]);
        
        setStore(storeData);
        // Filter products that belong to this store
        const storeProducts = allProducts.filter(p => p.user?._id === id);
        setProducts(storeProducts);
      } catch (err) {
        console.error(err);
        setError('Gagal memuat profil toko. Toko mungkin tidak ditemukan atau belum disetujui.');
      } finally {
        setLoading(false);
      }
    };
    
    if (id) fetchStoreData();
  }, [id]);

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    alert(`${product.name} added to cart!`);
  };

  const formatWhatsApp = (link) => {
    if (!link) return '#';
    if (!link.startsWith('http')) return `https://${link}`;
    return link;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex justify-center items-center">
        <div className="text-sage text-xl font-bold animate-pulse">Memuat halaman toko...</div>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="min-h-screen bg-cream flex flex-col justify-center items-center p-4 text-center">
        <div className="text-red-500 text-xl font-bold mb-4">{error || 'Toko tidak ditemukan'}</div>
        <button 
          onClick={() => navigate('/shop')}
          className="bg-sage text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-opacity-90"
        >
          <FiArrowLeft /> Kembali ke Belanja
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream pb-12">
      {/* Store Banner */}
      <div className="bg-white shadow-sm border-b border-sage/10 relative">
        {/* Cover / Background pattern */}
        <div className="h-32 md:h-48 bg-gradient-to-r from-sage/30 to-sage/10 w-full overflow-hidden relative">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(0,0,0,0.15) 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative -mt-16 md:-mt-20 pb-8 flex flex-col md:flex-row items-center md:items-end gap-6 text-center md:text-left">
            {/* Store Logo */}
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white bg-white shadow-xl overflow-hidden flex-shrink-0 relative z-10">
              {store.storeLogo ? (
                <img 
                  src={store.storeLogo?.startsWith('http') ? store.storeLogo : `${import.meta.env.VITE_API_BASE_URL || (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000')}${store.storeLogo?.startsWith('/') ? '' : '/'}${store.storeLogo}`}
                  alt={store.storeName || store.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-sage/20 flex justify-center items-center text-sage">
                  <FiShoppingBag className="w-16 h-16" />
                </div>
              )}
            </div>
            
            {/* Store Info */}
            <div className="flex-1 pb-2">
              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-800 mb-2">
                {store.storeName || store.name}
              </h1>
              
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-gray-600 mb-4">
                {store.phone && (
                  <div className="flex items-center gap-1.5">
                    <FiPhone className="text-sage" /> {store.phone}
                  </div>
                )}
                {store.address && (
                  <div className="flex items-center gap-1.5 max-w-xs truncate" title={store.address}>
                    <FiMapPin className="text-sage" /> {store.address}
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <FiShoppingBag className="text-sage" /> {products.length} Produk
                </div>
              </div>
              
              {store.storeDescription && (
                <p className="text-gray-600 max-w-2xl text-sm md:text-base leading-relaxed">
                  {store.storeDescription}
                </p>
              )}
            </div>
            
            {/* Actions */}
            <div className="pb-4">
              {store.whatsappLink ? (
                <a 
                  href={formatWhatsApp(store.whatsappLink)}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#25D366] text-white px-6 py-3 rounded-full font-bold hover:bg-opacity-90 transition-all shadow-lg shadow-green-500/20 hover:shadow-green-500/40 hover:-translate-y-0.5"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
                  Chat Penjual
                </a>
              ) : (
                <button 
                  className="inline-flex items-center gap-2 bg-sage text-white px-6 py-3 rounded-full font-bold opacity-50 cursor-not-allowed"
                  title="Toko ini belum menyertakan link WhatsApp"
                >
                  <FiPhone /> Chat Penjual
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-brown">Semua Produk</h2>
          <div className="text-sm font-medium text-gray-500 bg-white px-4 py-1.5 rounded-full border border-gray-100 shadow-sm">
            Menampilkan {products.length} produk
          </div>
        </div>

        {products.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-sm">
            <div className="w-24 h-24 bg-sage/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiShoppingBag className="w-10 h-10 text-sage" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Belum ada produk</h3>
            <p className="text-gray-500 max-w-md mx-auto">Toko ini belum menambahkan produk apapun ke katalog mereka.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <div key={product._id} className="bg-white rounded-2xl shadow-lg shadow-sage/5 overflow-hidden flex flex-col transition-transform hover:-translate-y-1">
                <div className="h-48 bg-gray-100 overflow-hidden relative group">
                  <img 
                    src={product.image?.startsWith('http') ? product.image : `${import.meta.env.VITE_API_BASE_URL || (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000')}${product.image?.startsWith('/') ? '' : '/'}${product.image}`} 
                    alt={product.name} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  {product.stock === 0 && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="bg-red-500 text-white px-3 py-1 rounded-full font-bold text-sm tracking-wider">HABIS</span>
                    </div>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-sage uppercase tracking-wider">{product.category}</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2">{product.name}</h3>
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2 flex-1">{product.description}</p>
                  <div className="flex flex-col gap-3 mt-auto pt-4 border-t border-gray-100">
                    <span className="text-lg font-extrabold text-brown">Rp {product.price.toLocaleString('id-ID')}</span>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => navigate(`/messages?productId=${product._id}`)}
                        className="flex-1 bg-sage/10 text-sage px-3 py-2 rounded-xl font-bold text-sm hover:bg-sage/20 flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <FiMessageCircle /> Tanya
                      </button>
                      <button 
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock === 0}
                        className="flex-1 bg-sage text-white px-3 py-2 rounded-xl font-bold text-sm hover:bg-sage/90 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-sage/20 transition-all"
                      >
                        + Keranjang
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StoreDetail;
