import { useState, useEffect } from 'react';
import { FiSave, FiImage, FiShoppingBag, FiMapPin, FiPhone, FiFileText, FiLink, FiUpload } from 'react-icons/fi';
import { getUserProfile, updateUserProfile, uploadProductImage } from '../../services/api';
import useAuthStore from '../../store/authStore';

const StoreProfile = () => {
  const [profile, setProfile] = useState({
    storeName: '',
    storeDescription: '',
    storeLogo: '',
    address: '',
    phone: '',
    whatsappLink: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { user, updateUser } = useAuthStore();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getUserProfile(user.token);
        setProfile({
          storeName: data.storeName || '',
          storeDescription: data.storeDescription || '',
          storeLogo: data.storeLogo || '',
          address: data.address || '',
          phone: data.phone || '',
          whatsappLink: data.whatsappLink || '',
        });
      } catch (error) {
        console.error('Failed to fetch profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user.token]);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formDataObj = new FormData();
    formDataObj.append('image', file);
    setUploading(true);

    try {
      const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${baseURL}/upload`, {
        method: 'POST',
        body: formDataObj,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to upload image');
      setProfile({ ...profile, storeLogo: data.image });
    } catch (error) {
      console.error(error);
      alert('Failed to upload image: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updatedUser = await updateUserProfile(profile, user.token);
      // Update local storage if needed, though mostly store fields are not strictly needed in local storage
      // but let's call updateUser just in case to keep it synced
      updateUser({ ...user, ...updatedUser });
      alert('Store profile updated successfully!');
    } catch (error) {
      console.error('Update error:', error);
      alert('Failed to update store profile: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-500">Loading profile...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Store Profile</h2>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-sage/10 p-8 max-w-2xl">
        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center space-x-2">
              <FiShoppingBag className="text-sage" />
              <span>Nama Toko</span>
            </label>
            <input 
              type="text" 
              name="storeName" 
              value={profile.storeName} 
              onChange={handleChange} 
              placeholder="Store Name"
              className="w-full bg-cream border border-sage/30 rounded-xl px-4 py-3 focus:ring-2 focus:ring-sage transition-all" 
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center space-x-2">
              <FiImage className="text-sage" />
              <span>Logo / Foto Toko</span>
            </label>
            <div className="flex items-center space-x-4">
              {profile.storeLogo && (
                <div className="w-16 h-16 rounded-full overflow-hidden border border-sage/30 shrink-0">
                  <img src={profile.storeLogo} alt="Store Logo" className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex-1">
                <label className="flex items-center justify-center w-full bg-cream border border-sage/30 rounded-xl px-4 py-3 cursor-pointer hover:bg-sage/10 transition-all border-dashed">
                  <FiUpload className="mr-2 text-sage" />
                  <span className="text-sm text-gray-600">{uploading ? 'Uploading...' : 'Upload Foto'}</span>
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
              value={profile.storeDescription} 
              onChange={handleChange} 
              rows="3"
              placeholder="Store Description"
              className="w-full bg-cream border border-sage/30 rounded-xl px-4 py-3 focus:ring-2 focus:ring-sage transition-all" 
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center space-x-2">
                <FiPhone className="text-sage" />
                <span>Nomor Telepon</span>
              </label>
              <input 
                type="text" 
                name="phone" 
                value={profile.phone} 
                onChange={handleChange} 
                placeholder="Phone Number"
                className="w-full bg-cream border border-sage/30 rounded-xl px-4 py-3 focus:ring-2 focus:ring-sage transition-all" 
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center space-x-2">
                <FiMapPin className="text-sage" />
                <span>Alamat Toko</span>
              </label>
              <input 
                type="text" 
                name="address" 
                value={profile.address} 
                onChange={handleChange} 
                placeholder="Address"
                className="w-full bg-cream border border-sage/30 rounded-xl px-4 py-3 focus:ring-2 focus:ring-sage transition-all" 
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center space-x-2">
              <FiLink className="text-sage" />
              <span>Link WhatsApp</span>
            </label>
            <input 
              type="text" 
              name="whatsappLink" 
              value={profile.whatsappLink} 
              onChange={handleChange} 
              placeholder="https://wa.me/..."
              className="w-full bg-cream border border-sage/30 rounded-xl px-4 py-3 focus:ring-2 focus:ring-sage transition-all" 
            />
          </div>

          <div className="pt-4 border-t border-sage/10">
            <button 
              type="submit"
              disabled={saving || uploading}
              className="w-full bg-sage text-white px-6 py-3 rounded-xl flex items-center justify-center space-x-2 shadow-md shadow-sage/30 hover:bg-opacity-90 disabled:opacity-50 font-bold"
            >
              <FiSave />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StoreProfile;
