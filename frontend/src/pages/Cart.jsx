import { Link, useNavigate } from 'react-router-dom';
import { FiTrash2, FiMinus, FiPlus } from 'react-icons/fi';
import useCartStore from '../store/cartStore';

const Cart = () => {
  const { cartItems, addToCart, removeFromCart, getCartTotal } = useCartStore();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-cream py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold text-brown mb-8">Shopping Cart</h1>

        {cartItems.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl shadow-sm text-center">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
            <Link to="/shop" className="text-sage font-bold hover:underline">
              Go back to Shop
            </Link>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-1 space-y-4">
              {cartItems.map((item) => (
                <div key={item.product} className="bg-white p-4 rounded-xl shadow-sm flex items-center gap-4">
                  <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                    <img 
                      src={item.image.startsWith('http') || item.image.startsWith('/') ? item.image : `${import.meta.env.VITE_API_BASE_URL || (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000')}${item.image}`} 
                      alt={item.name} 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <div className="flex-1">
                    <Link to={`/product/${item.product}`} className="font-bold text-gray-800 hover:text-sage line-clamp-1">
                      {item.name}
                    </Link>
                    <p className="text-sage font-bold">Rp {item.price.toLocaleString('id-ID')}</p>
                  </div>
                  <div className="flex items-center space-x-3 bg-gray-50 p-2 rounded-lg">
                    <button 
                      onClick={() => addToCart(item, item.qty - 1)}
                      disabled={item.qty <= 1}
                      className="p-1 text-gray-500 hover:text-sage disabled:opacity-50"
                    >
                      <FiMinus />
                    </button>
                    <span className="w-8 text-center font-bold text-gray-800">{item.qty}</span>
                    <button 
                      onClick={() => addToCart(item, item.qty + 1)}
                      disabled={item.qty >= item.stock}
                      className="p-1 text-gray-500 hover:text-sage disabled:opacity-50"
                    >
                      <FiPlus />
                    </button>
                  </div>
                  <button 
                    onClick={() => removeFromCart(item.product)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              ))}
            </div>

            <div className="w-full md:w-80 shrink-0">
              <div className="bg-white p-6 rounded-2xl shadow-sm sticky top-24">
                <h3 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-100 pb-4">Order Summary</h3>
                <div className="flex justify-between mb-2 text-gray-600">
                  <span>Subtotal ({cartItems.reduce((a, c) => a + c.qty, 0)} items)</span>
                  <span>Rp {getCartTotal().toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between mb-4 text-gray-600">
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>
                <div className="flex justify-between items-center border-t border-gray-100 pt-4 mb-6">
                  <span className="text-lg font-bold text-gray-800">Total</span>
                  <span className="text-xl font-extrabold text-sage">Rp {getCartTotal().toLocaleString('id-ID')}</span>
                </div>
                <button 
                  onClick={() => navigate('/checkout')}
                  className="w-full bg-sage text-white font-bold py-3 rounded-xl shadow-md hover:bg-opacity-90 transition-colors"
                >
                  Proceed to Checkout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
