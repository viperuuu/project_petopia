import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useCartStore from '../store/cartStore';
import useAuthStore from '../store/authStore';
import { createOrder } from '../services/api';
import { FiCreditCard, FiTruck, FiCheckCircle } from 'react-icons/fi';

const Checkout = () => {
  const { cartItems, getCartTotal, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [shippingMethod, setShippingMethod] = useState('delivery');

  const [shippingAddress, setShippingAddress] = useState({
    address: '',
    city: '',
    postalCode: '',
    country: 'Indonesia',
  });

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/shop');
    }
    if (!user) {
      navigate('/login');
    }
  }, [cartItems, navigate, user]);

  const handleInputChange = (e) => {
    setShippingAddress({ ...shippingAddress, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (shippingMethod === 'delivery' && (!shippingAddress.address || !shippingAddress.city || !shippingAddress.postalCode)) {
      return alert('Please fill in all shipping details');
    }

    setLoading(true);
    const shippingPrice = shippingMethod === 'delivery' ? 20000 : 0;
    try {
      const orderData = {
        orderItems: cartItems.map(item => ({
          product: item._id || item.product,
          name: item.name,
          qty: item.qty,
          image: item.image,
          price: item.price,
        })),
        shippingMethod,
        shippingAddress: shippingMethod === 'delivery' ? shippingAddress : { address: 'Pickup', city: 'Pickup', postalCode: '00000' },
        paymentMethod: 'WhatsApp',
        itemsPrice: getCartTotal(),
        shippingPrice,
        totalPrice: getCartTotal() + shippingPrice,
      };

      const newOrder = await createOrder(orderData, user.token);
      
      const orderId = newOrder._id;
      const totalAmount = orderData.totalPrice.toLocaleString('id-ID');
      const waNumber = '6281234567890'; // Ganti dengan nomor WhatsApp penjual/admin
      let textMessage = `Halo, saya ingin melakukan pembayaran untuk pesanan saya.\n\n`;
      textMessage += `*ID Pesanan*: ${orderId}\n`;
      textMessage += `*Total Pembayaran*: Rp ${totalAmount}\n`;
      textMessage += `*Metode Pengiriman*: ${shippingMethod === 'delivery' ? 'Di Antar' : 'Ambil Sendiri'}\n`;
      
      if (shippingMethod === 'delivery') {
        textMessage += `*Alamat*: ${shippingAddress.address}, ${shippingAddress.city}, ${shippingAddress.postalCode}\n\n`;
      }
      
      textMessage += `Mohon info instruksi pembayarannya. Terima kasih!`;
      
      const sellerWaLink = cartItems.length > 0 && cartItems[0].sellerWhatsapp 
        ? cartItems[0].sellerWhatsapp 
        : 'https://wa.me/6281234567890'; // Fallback if no link found

      const waUrl = `${sellerWaLink}?text=${encodeURIComponent(textMessage)}`;
      
      window.open(waUrl, '_blank');
      
      clearCart();
      navigate('/orders');
    } catch (error) {
      console.error(error);
      alert('Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Cart is Empty</h2>
          <button onClick={() => navigate('/shop')} className="bg-sage text-white px-6 py-2 rounded-lg font-bold">Go to Shop</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-extrabold text-brown mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-sage/10">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center space-x-2">
                <FiTruck className="text-sage" />
                <span>Shipping Method</span>
              </h2>
              <div className="space-y-3 mb-6">
                <label className={`flex items-center space-x-3 p-4 border rounded-xl cursor-pointer transition-colors ${shippingMethod === 'delivery' ? 'border-sage bg-sage/5' : 'border-gray-200 hover:border-sage/50'}`}>
                  <input type="radio" name="shippingMethod" value="delivery" checked={shippingMethod === 'delivery'} onChange={(e) => setShippingMethod(e.target.value)} className="w-4 h-4 text-sage" />
                  <span className="font-medium text-gray-800">Di Antar (Rp 20.000)</span>
                </label>
                <label className={`flex items-center space-x-3 p-4 border rounded-xl cursor-pointer transition-colors ${shippingMethod === 'pickup' ? 'border-sage bg-sage/5' : 'border-gray-200 hover:border-sage/50'}`}>
                  <input type="radio" name="shippingMethod" value="pickup" checked={shippingMethod === 'pickup'} onChange={(e) => setShippingMethod(e.target.value)} className="w-4 h-4 text-sage" />
                  <span className="font-medium text-gray-800">Ambil Sendiri ke Lokasi Penjual (Gratis)</span>
                </label>
              </div>

              {shippingMethod === 'delivery' && (
                <>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Shipping Address</h3>
                  <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Address</label>
                  <input type="text" name="address" value={shippingAddress.address} onChange={handleInputChange} className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:ring-2 focus:ring-sage" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                    <input type="text" name="city" value={shippingAddress.city} onChange={handleInputChange} className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:ring-2 focus:ring-sage" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
                    <input type="text" name="postalCode" value={shippingAddress.postalCode} onChange={handleInputChange} className="w-full bg-cream border border-sage/30 rounded-lg px-4 py-2 focus:ring-2 focus:ring-sage" required />
                  </div>
                  </div>
                </form>
                </>
              )}
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-sage/10">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center space-x-2">
                <FiCreditCard className="text-sage" />
                <span>Payment Method</span>
              </h2>
              <div className="space-y-3">
                <label className="flex items-center space-x-3 p-4 border border-sage/30 rounded-xl cursor-pointer bg-sage/5">
                  <input type="radio" checked readOnly className="w-4 h-4 text-sage" />
                  <span className="font-medium text-gray-800">WhatsApp (Transfer Manual)</span>
                </label>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-sage/10 sticky top-24">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6">
                {cartItems.map((item) => (
                  <div key={item._id || item.product} className="flex justify-between items-center text-sm">
                    <span className="text-gray-600 truncate pr-4">{item.name} <span className="text-sage font-bold">x{item.qty}</span></span>
                    <span className="font-medium text-gray-800 whitespace-nowrap">Rp {(item.price * item.qty).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-sage/10 pt-4 space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>Rp {getCartTotal().toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>Rp {shippingMethod === 'delivery' ? '20,000' : '0'}</span>
                </div>
                <div className="flex justify-between font-bold text-lg text-brown pt-2 border-t border-sage/10">
                  <span>Total</span>
                  <span>Rp {(getCartTotal() + (shippingMethod === 'delivery' ? 20000 : 0)).toLocaleString()}</span>
                </div>
              </div>

              <button 
                onClick={handlePlaceOrder}
                disabled={loading}
                className="w-full bg-sage text-white font-bold py-4 rounded-xl shadow-md hover:bg-opacity-90 transition-colors disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Place Order & Pay'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
