import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { FiTool } from 'react-icons/fi';

const InfoPage = () => {
  const location = useLocation();
  const path = location.pathname.replace('/', '').replace('-', ' ');
  const title = path.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

  return (
    <div className="min-h-screen bg-cream py-20 px-4 flex flex-col items-center justify-center">
      <div className="bg-white p-12 rounded-3xl shadow-sm border border-sage/20 text-center max-w-lg w-full">
        <FiTool className="w-20 h-20 text-sage/40 mx-auto mb-6" />
        <h1 className="text-3xl font-extrabold text-brown mb-4">{title || 'Halaman'}</h1>
        <p className="text-gray-600 mb-8">
          Maaf, halaman ini sedang dalam tahap pengembangan dan akan segera hadir!
        </p>
        <Link 
          to="/"
          className="inline-block bg-sage text-white px-8 py-3 rounded-full font-bold hover:bg-opacity-90 transition-colors shadow-md"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
};

export default InfoPage;
