import { Link } from 'react-router-dom';
import { FiFacebook, FiInstagram, FiTwitter } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-sage/20 pt-16 pb-8 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="inline-block mb-4">
              <img src="/logo.jpg" alt="Petopia Logo" className="h-12 mix-blend-multiply" />
            </Link>
            <p className="text-gray-600 mb-6">
              Semua Kebutuhan Hewan Peliharaan dalam Satu Tempat. Belanja dengan mudah dan aman.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-gray-900 mb-4 uppercase tracking-wider text-sm">Quick Links</h3>
            <ul className="space-y-3">
              <li><Link to="/shop" className="text-gray-600 hover:text-sage transition-colors">Shop</Link></li>
              <li><Link to="/categories" className="text-gray-600 hover:text-sage transition-colors">Categories</Link></li>
              <li><Link to="/adoption" className="text-gray-600 hover:text-sage transition-colors">Adoption</Link></li>
              <li><Link to="/promo" className="text-gray-600 hover:text-sage transition-colors">Promo</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="font-bold text-gray-900 mb-4 uppercase tracking-wider text-sm">Customer Service</h3>
            <ul className="space-y-3">
              <li><Link to="/contact" className="text-gray-600 hover:text-sage transition-colors">Contact Us</Link></li>
              <li><Link to="/faq" className="text-gray-600 hover:text-sage transition-colors">FAQ</Link></li>
              <li><Link to="/shipping" className="text-gray-600 hover:text-sage transition-colors">Shipping Info</Link></li>
              <li><Link to="/returns" className="text-gray-600 hover:text-sage transition-colors">Returns</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-bold text-gray-900 mb-4 uppercase tracking-wider text-sm">Newsletter</h3>
            <p className="text-gray-600 mb-4">Subscribe for tips and updates!</p>
            <form className="flex flex-col gap-2">
              <input 
                type="email" 
                placeholder="Your email address" 
                className="bg-cream border border-sage/30 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-sage focus:border-transparent flex-grow"
              />
              <button type="submit" className="bg-sage text-white px-4 py-2 rounded-lg hover:bg-opacity-90 transition-colors font-medium">
                Subscribe
              </button>
            </form>
          </div>
        </div>
        
        <div className="border-t border-sage/20 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} PETOPIA. All rights reserved.
          </p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            {/* Social Icons */}
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-sage transition-colors p-2 hover:bg-sage/10 rounded-full">
              <FiFacebook className="w-5 h-5" />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-sage transition-colors p-2 hover:bg-sage/10 rounded-full">
              <FiInstagram className="w-5 h-5" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-sage transition-colors p-2 hover:bg-sage/10 rounded-full">
              <FiTwitter className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
