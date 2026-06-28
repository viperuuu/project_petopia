import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import useAuthStore from '../../store/authStore';
import { FiSend, FiMessageCircle, FiX } from 'react-icons/fi';

const ChatBox = ({ orderId, sellerId, buyerId }) => {
  const { user } = useAuthStore();
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Only connect if the chatbox is open to save resources
    if (isOpen) {
      const newSocket = io((import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000')); // Assuming backend is on port 5000
      setSocket(newSocket);

      newSocket.on('connect', () => {
        // Join a room unique to this order
        newSocket.emit('join_room', { roomId: orderId });
      });

      newSocket.on('receive_message', (data) => {
        setMessages((prev) => [...prev, data]);
      });

      return () => newSocket.close();
    }
  }, [isOpen, orderId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim() && socket) {
      const messageData = {
        roomId: orderId,
        senderId: user._id,
        content: newMessage,
        senderName: user.name,
      };
      
      socket.emit('send_message', messageData);
      setNewMessage('');
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-sage/10 text-sage hover:bg-sage/20 px-4 py-2 rounded-xl transition-colors font-medium text-sm"
      >
        <FiMessageCircle /> Chat Pesanan
      </button>

      {isOpen && (
        <div className="fixed bottom-4 right-4 w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 z-50 overflow-hidden flex flex-col h-96">
          <div className="bg-sage text-white px-4 py-3 flex justify-between items-center">
            <h3 className="font-bold flex items-center gap-2">
              <FiMessageCircle /> Chat
            </h3>
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1 rounded-lg">
              <FiX />
            </button>
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col gap-3">
            {messages.length === 0 && (
              <p className="text-xs text-center text-gray-400 my-auto">Belum ada pesan. Mulai obrolan!</p>
            )}
            {messages.map((msg, idx) => {
              const isMe = msg.senderId === user._id;
              return (
                <div key={idx} className={`flex flex-col max-w-[80%] ${isMe ? 'self-end' : 'self-start'}`}>
                  <span className={`text-[10px] text-gray-500 mb-1 ${isMe ? 'text-right' : 'text-left'}`}>
                    {msg.senderName}
                  </span>
                  <div className={`px-3 py-2 rounded-2xl text-sm ${isMe ? 'bg-sage text-white rounded-tr-sm' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm'}`}>
                    {msg.content}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-200 bg-white flex gap-2">
            <input 
              type="text" 
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Ketik pesan..." 
              className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sage"
            />
            <button 
              type="submit"
              disabled={!newMessage.trim()}
              className="bg-sage text-white w-9 h-9 rounded-full flex items-center justify-center hover:bg-opacity-90 disabled:opacity-50"
            >
              <FiSend className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default ChatBox;
