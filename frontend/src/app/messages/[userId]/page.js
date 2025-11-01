'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';

export default function UserMessagesPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.userId;

  const [messages, setMessages] = useState([]);
  const [user, setUser] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);

  // جلب معلومات المستخدم والرسائل
  useEffect(() => {
    if (userId) {
      fetchUserAndMessages();
    }
  }, [userId]);

  const fetchUserAndMessages = async () => {
    try {
      setLoading(true);
      
      // جلب معلومات المستخدم عبر الباك اند مباشرة
      const userResponse = await axios.get(`http://localhost:4000/users/${userId}`, { withCredentials: true });
      setUser(userResponse.data);

      // جلب الرسائل مع هذا المستخدم عبر الباك اند مباشرة
      const messagesResponse = await axios.get(`http://localhost:4000/messages/${userId}`, { withCredentials: true });
      setMessages(messagesResponse.data);

      // تحديد الرسائل كمقروءة عبر الباك اند مباشرة
      await axios.post(`http://localhost:4000/messages/${userId}/read`, {}, { withCredentials: true });
      
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('حدث خطأ في جلب البيانات');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;

    try {
      setSending(true);
      
      const response = await axios.post('http://localhost:4000/messages', {
        receiverId: parseInt(userId),
        content: newMessage.trim(),
        replyToId: replyingTo?.id || null
      }, {
        withCredentials: true
      });

      // إضافة الرسالة الجديدة للقائمة
      setMessages(prev => [...prev, response.data]);
      setNewMessage('');
      setReplyingTo(null);
      
    } catch (error) {
      console.error('Error sending message:', error);
      setError('حدث خطأ في إرسال الرسالة');
    } finally {
      setSending(false);
    }
  };

  const handleReply = (message) => {
    setReplyingTo(message);
    setNewMessage('');
  };

  const cancelReply = () => {
    setReplyingTo(null);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return 'منذ قليل';
    } else if (diffInHours < 24) {
      return `منذ ${Math.floor(diffInHours)} ساعة`;
    } else {
      return date.toLocaleDateString('ar-SA');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">جاري تحميل الرسائل...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => router.back()}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            العودة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 space-x-reverse">
              <button 
                onClick={() => router.back()}
                className="text-gray-500 hover:text-gray-700"
              >
                ← العودة
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  محادثة مع {user?.username}
                </h1>
                <p className="text-gray-600">
                  {messages.length} رسالة
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Messages Container */}
        <div className="bg-white rounded-lg shadow-sm">
          {/* Messages List */}
          <div className="p-6 max-h-96 overflow-y-auto border-b">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">لا توجد رسائل بعد</p>
                <p className="text-sm text-gray-400 mt-2">ابدأ المحادثة بإرسال رسالة</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <div 
                    key={message.id}
                    className={`flex ${message.sender.id === parseInt(userId) ? 'justify-start' : 'justify-end'}`}
                  >
                    <div className={`max-w-xs lg:max-w-md ${
                      message.sender.id === parseInt(userId) ? 'mr-0' : 'ml-0'
                    }`}>
                      {/* Reply indicator */}
                      {message.replyTo && (
                        <div className={`text-xs mb-1 px-2 py-1 rounded ${
                          message.sender.id === parseInt(userId) 
                            ? 'bg-gray-200 text-gray-600' 
                            : 'bg-blue-100 text-blue-600'
                        }`}>
                          رد على: {message.replyTo.content.substring(0, 30)}...
                        </div>
                      )}
                      
                      <div className={`px-4 py-2 rounded-lg ${
                        message.sender.id === parseInt(userId) 
                          ? 'bg-gray-100 text-gray-900' 
                          : 'bg-blue-500 text-white'
                      }`}>
                        <p className="text-sm">{message.content}</p>
                        <div className="flex items-center justify-between mt-1">
                          <p className={`text-xs ${
                            message.sender.id === parseInt(userId) 
                              ? 'text-gray-500' 
                              : 'text-blue-100'
                          }`}>
                            {formatDate(message.createdAt)}
                          </p>
                          <button
                            onClick={() => handleReply(message)}
                            className={`text-xs px-2 py-1 rounded hover:opacity-80 ${
                              message.sender.id === parseInt(userId) 
                                ? 'text-gray-600 hover:bg-gray-200' 
                                : 'text-blue-100 hover:bg-blue-400'
                            }`}
                          >
                            رد
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Send Message Form */}
          <form onSubmit={handleSendMessage} className="p-6">
            {/* Reply indicator */}
            {replyingTo && (
              <div className="mb-4 p-3 bg-blue-50 border-r-4 border-blue-500 rounded">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-700 font-medium">
                      رد على رسالة من {replyingTo.sender.username}:
                    </p>
                    <p className="text-sm text-blue-600 mt-1">
                      {replyingTo.content.substring(0, 100)}
                      {replyingTo.content.length > 100 ? '...' : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={cancelReply}
                    className="text-blue-500 hover:text-blue-700 text-xl font-bold"
                  >
                    ×
                  </button>
                </div>
              </div>
            )}
            
            <div className="flex space-x-4 space-x-reverse">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder={replyingTo ? "اكتب ردك هنا..." : "اكتب رسالتك هنا..."}
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={sending}
              />
              <button
                type="submit"
                disabled={sending || !newMessage.trim()}
                className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sending ? 'جاري الإرسال...' : (replyingTo ? 'رد' : 'إرسال')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
