import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-[80vh] px-4 overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 z-0 opacity-40 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/hero-bg.png')" }}
      />
      
      {/* Content */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 text-center max-w-3xl"
      >
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-brown mb-6">
          Temukan Sahabat dan Kebutuhan Hewan Kesayanganmu
        </h1>
        <p className="text-xl text-gray-600 mb-10">
          Belanja hewan peliharaan, makanan premium, kandang nyaman, dan aksesoris terbaik hanya di <span className="font-bold text-sage">Petopia</span>.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/shop" className="bg-sage hover:bg-opacity-90 text-white px-8 py-3 rounded-full font-bold transition-all shadow-lg shadow-sage/30">
            Belanja Sekarang
          </Link>
          <Link to="/categories" className="bg-white hover:bg-cream text-sage border border-sage px-8 py-3 rounded-full font-bold transition-all shadow-sm">
            Jelajahi Kategori
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default Home;
