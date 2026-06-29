import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { applySeller, uploadProductImage } from '../services/api';
import { FiShoppingBag, FiMapPin, FiPhone, FiFileText, FiLink, FiUpload, FiImage } from 'react-icons/fi';

const ApplySeller = () => {
  const { user, updateUser } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    storeName: '',
    storeDescription: '',
    storeAddress: '',
    phoneNumber: '',
    whatsappLink: '',
    storeLogo: '',
  });
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const imageData = new FormData();
    imageData.append('image', file);

    setUploadingImage(true);
    try {
      const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${baseURL}/upload`, {
        method: 'POST',
        body: imageData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to upload image');
      setFormData({ ...formData, storeLogo: data.image });
    } catch (error) {
      console.error(error);
      alert('Failed to upload image: ' + error.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await applySeller(formData, user.token);
      updateUser({ sellerStatus: result.sellerStatus });
      alert('Application submitted successfully! Please wait for admin approval.');
      navigate('/');
    } catch (error) {
      console.error(error);
      alert('Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  if (user.sellerStatus === 'PENDING') {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-4 text-center">
        <FiShoppingBag className="w-20 h-20 text-orange-400 mb-6" />
        <h1 className="text-3xl font-extrabold text-brown mb-4">Application Pending</h1>
        <p className="text-gray-600 max-w-md mb-8">
          Your request to open a store is currently being reviewed by our team. You will be notified once it is approved.
        </p>
        <button onClick={() => navigate('/')} className="bg-sage text-white px-8 py-3 rounded-xl font-bold shadow-md hover:bg-opacity-90">
          Return to Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-brown mb-4 flex items-center justify-center space-x-3">
            <FiShoppingBag className="text-sage" />
            <span>Buka Toko Gratis</span>
          </h1>
          <p className="text-gray-600">
            Daftarkan toko Anda sekarang dan mulailah berjualan produk dan layanan adopsi hewan ke jutaan pelanggan Petopia!
          </p>
        </div>

        <div className="bg-white p-8 md:p-10 rounded-3xl shadow-lg border border-sage/10">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center space-x-2">
                <FiShoppingBag className="text-sage" />
                <span>Nama Toko</span>
              </label>
              <input 
                type="text" 
                name="storeName" 
                value={formData.storeName} 
                onChange={handleChange} 
                required 
                placeholder="Misal: Budi Petshop"
                className="w-full bg-cream border border-sage/30 rounded-xl px-4 py-3 focus:ring-2 focus:ring-sage transition-all" 
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center space-x-2">
                <FiImage className="text-sage" />
                <span>Logo / Foto Toko</span>
              </label>
              <div className="flex items-center space-x-4">
                {formData.storeLogo && (
                  <div className="w-16 h-16 rounded-full overflow-hidden border border-sage/30 shrink-0">
                    <img src={formData.storeLogo} alt="Store Logo" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex-1">
                  <label className="flex items-center justify-center w-full bg-cream border border-sage/30 rounded-xl px-4 py-3 cursor-pointer hover:bg-sage/10 transition-all border-dashed">
                    <FiUpload className="mr-2 text-sage" />
                    <span className="text-sm text-gray-600">{uploadingImage ? 'Uploading...' : 'Upload Foto'}</span>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleImageUpload} 
                      className="hidden" 
                    />
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center space-x-2">
                <FiFileText className="text-sage" />
                <span>Deskripsi Toko</span>
              </label>
              <textarea 
                name="storeDescription" 
                value={formData.storeDescription} 
                onChange={handleChange} 
                required 
                rows="3"
                placeholder="Ceritakan sedikit tentang toko Anda dan apa yang Anda jual..."
                className="w-full bg-cream border border-sage/30 rounded-xl px-4 py-3 focus:ring-2 focus:ring-sage transition-all" 
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center space-x-2">
                  <FiPhone className="text-sage" />
                  <span>Nomor Telepon / WhatsApp</span>
                </label>
                <input 
                  type="text" 
                  name="phoneNumber" 
                  value={formData.phoneNumber} 
                  onChange={handleChange} 
                  required 
                  placeholder="0812xxxxxxx"
                  className="w-full bg-cream border border-sage/30 rounded-xl px-4 py-3 focus:ring-2 focus:ring-sage transition-all" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center space-x-2">
                  <FiMapPin className="text-sage" />
                  <span>Alamat Lengkap Toko</span>
                </label>
                <input 
                  type="text" 
                  name="storeAddress" 
                  value={formData.storeAddress} 
                  onChange={handleChange} 
                  required 
                  placeholder="Jl. Merdeka No. 123, Jakarta"
                  className="w-full bg-cream border border-sage/30 rounded-xl px-4 py-3 focus:ring-2 focus:ring-sage transition-all" 
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center space-x-2">
                <FiLink className="text-sage" />
                <span>Link WhatsApp Pembayaran</span>
              </label>
              <input 
                type="text" 
                name="whatsappLink" 
                value={formData.whatsappLink} 
                onChange={handleChange} 
                required 
                placeholder="Misal: https://wa.me/628123456789 (Penting untuk checkout metode WhatsApp)"
                className="w-full bg-cream border border-sage/30 rounded-xl px-4 py-3 focus:ring-2 focus:ring-sage transition-all" 
              />
            </div>

            <div className="pt-6 border-t border-sage/10">
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-sage text-white font-bold text-lg py-4 rounded-xl shadow-md shadow-sage/30 hover:bg-opacity-90 transition-all disabled:opacity-50"
              >
                {loading ? 'Mengirim Pendaftaran...' : 'Daftar Sekarang'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ApplySeller;
