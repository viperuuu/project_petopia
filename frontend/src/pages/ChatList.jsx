import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Pusher from 'pusher-js';
import useAuthStore from '../store/authStore';
import { 
  getUserRooms, 
  getOrCreateProductRoom, 
  getOrCreateOrderRoom, 
  getRoomMessages,
  markRoomAsRead,
  sendMessage
} from '../services/api';
import { FiSend, FiMessageCircle, FiArrowLeft, FiPackage } from 'react-icons/fi';

const ChatList = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [pusher, setPusher] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    initializeChats();
  }, [user]);

  const initializeChats = async () => {
    setLoading(true);
    try {
      // 1. Fetch all rooms
      const allRooms = await getUserRooms(user.token);
      setRooms(allRooms);

      // 2. Check if we need to open/create a specific room via URL
      const productId = searchParams.get('productId');
      const orderId = searchParams.get('orderId');
      
      let targetRoom = null;

      if (productId) {
        targetRoom = await getOrCreateProductRoom(productId, user.token);
      } else if (orderId) {
        targetRoom = await getOrCreateOrderRoom(orderId, user.token);
      }

      if (targetRoom) {
        // If room is newly created, it might not be in allRooms yet
        if (!allRooms.find(r => r._id === targetRoom._id)) {
          // Re-fetch rooms to get populated fields
          const updatedRooms = await getUserRooms(user.token);
          setRooms(updatedRooms);
          const populatedTarget = updatedRooms.find(r => r._id === targetRoom._id);
          if(populatedTarget) openRoom(populatedTarget);
        } else {
          const populatedTarget = allRooms.find(r => r._id === targetRoom._id);
          openRoom(populatedTarget);
        }
      }
    } catch (error) {
      console.error('Error initializing chats:', error);
    } finally {
      setLoading(false);
    }
  };

  const openRoom = async (room) => {
    setActiveRoom(room);
    // Clear URL params
    setSearchParams({});
    
    // Fetch old messages
    try {
      const history = await getRoomMessages(room._id, user.token);
      setMessages(history);
      // Mark as read
      await markRoomAsRead(room._id, user.token);
    } catch (error) {
      console.error('Failed to fetch messages', error);
    }

    // Connect socket
    if (pusher) {
      pusher.unsubscribe(`chat-${room._id}`);
      pusher.disconnect();
    }
    const newPusher = new Pusher('694979185c22388bbbcd', {
      cluster: 'ap1'
    });
    setPusher(newPusher);
    
    const channel = newPusher.subscribe(`chat-${room._id}`);
    channel.bind('receive_message', (data) => {
      setMessages((prev) => {
        if (prev.find(m => m._id === data._id)) return prev;
        return [...prev, data];
      });
      // If we receive a message in the active room, mark it as read
      if (data.senderId !== user._id && data.sender?._id !== user._id) {
        markRoomAsRead(room._id, user.token).catch(err => console.error(err));
      }
    });
  };

  useEffect(() => {
    return () => {
      if (pusher) {
        if (activeRoom) pusher.unsubscribe(`chat-${activeRoom._id}`);
        pusher.disconnect();
      }
    };
  }, [pusher, activeRoom]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (newMessage.trim() && activeRoom) {
      try {
        await sendMessage(activeRoom._id, newMessage, user.token);
        setNewMessage('');
      } catch (err) {
        console.error('Failed to send message', err);
      }
    }
  };

  const getChatPartnerName = (room) => {
    if (!room) return '';
    return room.buyer._id === user._id ? room.seller.name : room.buyer.name;
  };

  if (loading) {
    return <div className="min-h-screen bg-cream flex justify-center items-center">Loading chats...</div>;
  }

  return (
    <div className="min-h-screen bg-cream py-12 px-4 mt-16">
      <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-sm border border-sage/20 overflow-hidden flex h-[80vh]">
        
        {/* Sidebar (List of Rooms) */}
        <div className={`w-full md:w-1/3 border-r border-gray-200 flex flex-col ${activeRoom ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-6 bg-sage text-white">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <FiMessageCircle /> Pesan
            </h2>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {rooms.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                Belum ada pesan.
              </div>
            ) : (
              rooms.map(room => (
                <div 
                  key={room._id} 
                  onClick={() => openRoom(room)}
                  className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-sage/5 transition-colors ${activeRoom?._id === room._id ? 'bg-sage/10 border-l-4 border-l-sage' : ''}`}
                >
                  <div className="font-bold text-gray-800">{getChatPartnerName(room)}</div>
                  <div className="text-sm text-gray-500 flex items-center gap-1 mt-1 truncate">
                    {room.product && <span className="bg-orange-100 text-orange-800 text-[10px] px-2 py-0.5 rounded-full">Produk</span>}
                    {room.order && <span className="bg-blue-100 text-blue-800 text-[10px] px-2 py-0.5 rounded-full">Pesanan</span>}
                    <span className="truncate">
                      {room.product ? room.product.name : (room.order ? `Order ID: ${room.order._id}` : 'Chat')}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`w-full md:w-2/3 flex flex-col ${!activeRoom ? 'hidden md:flex' : 'flex'}`}>
          {activeRoom ? (
            <>
              {/* Header */}
              <div className="p-4 border-b border-gray-200 bg-white flex items-center gap-3">
                <button className="md:hidden p-2 bg-gray-100 rounded-lg" onClick={() => setActiveRoom(null)}>
                  <FiArrowLeft />
                </button>
                <div>
                  <h3 className="font-bold text-gray-800">{getChatPartnerName(activeRoom)}</h3>
                  <div className="text-xs text-gray-500">
                    {activeRoom.product && `Tanya Produk: ${activeRoom.product.name}`}
                    {activeRoom.order && `Info Pesanan: ${activeRoom.order._id}`}
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 p-6 overflow-y-auto bg-gray-50 flex flex-col gap-4">
                {messages.map((msg, idx) => {
                  const isMe = msg.senderId ? msg.senderId === user._id : msg.sender._id === user._id;
                  const senderName = msg.senderName || (msg.sender && msg.sender.name);
                  
                  return (
                    <div key={idx} className={`flex flex-col max-w-[70%] ${isMe ? 'self-end' : 'self-start'}`}>
                      <span className={`text-[10px] text-gray-500 mb-1 ${isMe ? 'text-right' : 'text-left'}`}>
                        {senderName}
                      </span>
                      <div className={`px-4 py-2.5 rounded-2xl text-sm ${isMe ? 'bg-sage text-white rounded-tr-sm' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm'}`}>
                        {msg.content}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-200 flex gap-2">
                <input 
                  type="text" 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Tulis pesan..." 
                  className="flex-1 bg-gray-100 rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sage focus:bg-white transition-all"
                />
                <button 
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="bg-sage text-white w-12 h-12 rounded-full flex items-center justify-center hover:bg-opacity-90 disabled:opacity-50 transition-colors"
                >
                  <FiSend className="w-5 h-5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
              <FiMessageCircle className="w-16 h-16 mb-4 text-gray-300" />
              <p>Pilih pesan untuk mulai mengobrol</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ChatList;
