import { useState, useEffect } from 'react';
import { getAdoptions } from '../services/api';

const Adoption = () => {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPets = async () => {
      try {
        const data = await getAdoptions();
        setPets(data.filter(pet => pet.status === 'Available'));
      } catch (error) {
        console.error('Failed to fetch adoption pets');
      } finally {
        setLoading(false);
      }
    };
    fetchPets();
  }, []);

  const handleApply = (pet) => {
    let waUrl = '';
    
    if (pet.user && pet.user.whatsappLink) {
      waUrl = pet.user.whatsappLink;
    } else if (pet.user && pet.user.phone) {
      // Format phone number (remove leading 0 and replace with 62)
      let phone = pet.user.phone.replace(/^0/, '62');
      waUrl = `https://wa.me/${phone}`;
    }

    if (waUrl) {
      const message = `Halo, saya tertarik untuk mengadopsi ${pet.name} (Jenis: ${pet.species}, Umur: ${pet.age}). Apakah masih tersedia?`;
      // Ensure the URL correctly appends the text parameter depending on if it already has query params
      const separator = waUrl.includes('?') ? '&' : '?';
      window.open(`${waUrl}${separator}text=${encodeURIComponent(message)}`, '_blank');
    } else {
      alert(`Thank you for your interest in ${pet.name}! Our adoption team will contact you shortly.`);
    }
  };

  return (
    <div className="min-h-screen bg-cream py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-extrabold text-brown mb-4 text-center">Pet Adoption</h1>
        <p className="text-gray-500 text-center max-w-2xl mx-auto mb-12">
          Give a furry friend a forever home. These wonderful animals are looking for love and a family to call their own.
        </p>

        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading pets...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {pets.map((pet) => (
              <div key={pet._id} className="bg-white rounded-3xl overflow-hidden shadow-lg shadow-sage/5 flex flex-col transition-transform hover:-translate-y-2 border border-sage/10">
                <div className="h-64 bg-gray-100 overflow-hidden relative">
                  <img 
                    src={pet.image.startsWith('http') || pet.image.startsWith('/') ? pet.image : `${import.meta.env.VITE_API_BASE_URL || (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000')}${pet.image}`} 
                    alt={pet.name} 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold text-sage">
                    {pet.species}
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">{pet.name}</h3>
                  <div className="flex items-center gap-4 text-sm font-medium text-gray-600 mb-4 bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <div>
                      <span className="block text-xs text-gray-400">Age</span>
                      {pet.age}
                    </div>
                    <div className="w-px h-8 bg-gray-200"></div>
                    <div>
                      <span className="block text-xs text-gray-400">Gender</span>
                      {pet.gender}
                    </div>
                    <div className="w-px h-8 bg-gray-200"></div>
                    <div>
                      <span className="block text-xs text-gray-400">Health</span>
                      {pet.health_status}
                    </div>
                  </div>
                  <p className="text-gray-500 mb-6 flex-1">{pet.description}</p>
                  <button 
                    onClick={() => handleApply(pet)}
                    className="w-full bg-sage text-white font-bold py-3 rounded-xl shadow-md hover:bg-opacity-90 transition-colors mt-auto"
                  >
                    Apply for Adoption
                  </button>
                </div>
              </div>
            ))}

            {pets.length === 0 && (
              <div className="col-span-full text-center py-20 text-gray-500 bg-white rounded-3xl border border-sage/10 shadow-sm">
                No pets available for adoption at the moment. Please check back later!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Adoption;
