"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import Link from "next/link";
export default function Messages() {
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  useEffect(() => {
    fetchConversations();
  }, []);
  useEffect(() => {
    const userId = searchParams.get('userId');
    if (userId) {
      // البحث عن المستخدم في المحادثات الحالية
      const existingConversation = conversations.find(
        conv => conv.user.id === parseInt(userId)
      );
      if (existingConversation) {
        setSelectedUser(existingConversation.user);
      } else {
        // إذا لم يكن هناك محادثة موجودة، قم بجلب معلومات المستخدم
        fetchUserAndStartConversation(userId);
      }
    }
  }, [searchParams, conversations]);

  // جلب الرسائل عندما يتم تحديد مستخدم
  useEffect(() => {
    if (selectedUser) {
      fetchMessages(selectedUser.id);
      markMessagesAsRead(selectedUser.id);
    }
  }, [selectedUser]);

  const fetchUserAndStartConversation = async (userId) => {
    try {
      const response = await axios.get(`http://localhost:4000/users/${userId}`, { withCredentials: true });
      setSelectedUser(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء جلب معلومات المستخدم");
    }
  };

  const fetchConversations = async () => {
    try {
      const response = await axios.get("http://localhost:4000/messages", { withCredentials: true });
      setConversations(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء جلب المحادثات");
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const response = await axios.get(`http://localhost:4000/messages/${userId}`, { withCredentials: true });
      setMessages(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء جلب الرسائل");
    }
  };

  const markMessagesAsRead = async (userId) => {
    try {
      await axios.post(`http://localhost:4000/messages/${userId}/read`, {}, { withCredentials: true });
    } catch (err) {
      console.error("Error marking messages as read:", err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await axios.post("http://localhost:4000/messages", {
        receiverId: selectedUser.id,
        content: newMessage,
        replyToId: replyingTo?.id
      }, { withCredentials: true });
      setNewMessage("");
      setReplyingTo(null);
      fetchMessages(selectedUser.id);
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء إرسال الرسالة");
    }
  };

  const renderMessages = () => {
    return messages.map((message) => (
      <div
        key={message.id}
        className={`mb-4 ${
          message.senderId === selectedUser.id
            ? "text-right"
            : "text-left"
        }`}
      >
        <div
          className={`inline-block p-3 rounded-lg max-w-[70%] ${
            message.senderId === selectedUser.id
              ? "bg-gray-200"
              : "bg-blue-500 text-white"
          }`}
        >
          {message.replyTo && (
            <div className={`mb-2 p-2 rounded text-sm ${
              message.senderId === selectedUser.id
                ? "bg-gray-300"
                : "bg-blue-600"
            }`}>
              <div className="font-bold">
                رد على {message.replyTo.sender.username}
              </div>
              <div className="truncate">{message.replyTo.content}</div>
            </div>
          )}
          <div className="flex items-center mb-1">
            <Link
              href={`/profile/${message.sender.id}`}
              className={`font-bold ${
                message.senderId === selectedUser.id
                  ? "text-gray-700"
                  : "text-white"
              } hover:underline`}
            >
              {message.sender.username}
            </Link>
            <span className={`text-xs mx-2 ${
              message.senderId === selectedUser.id
                ? "text-gray-500"
                : "text-gray-200"
            }`}>
              {new Date(message.createdAt).toLocaleTimeString("ar-SA")}
            </span>
          </div>
          <p className="break-words">{message.content}</p>
          {!message.isRead && message.senderId === selectedUser.id && (
            <span className="text-xs text-gray-500 mt-1 block">
              تم الإرسال
            </span>
          )}
          <button
            onClick={() => setReplyingTo(message)}
            className={`text-xs mt-2 ${
              message.senderId === selectedUser.id
                ? "text-gray-600 hover:text-gray-800"
                : "text-gray-200 hover:text-white"
            }`}
          >
            رد
          </button>
        </div>
      </div>
    ));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex h-[calc(100vh-2rem)]">
        {/* قائمة المحادثات */}
        <div className="w-1/3 border-l border-gray-200 p-4 overflow-y-auto">
          <h2 className="text-xl font-bold mb-4">المحادثات</h2>
          {conversations.map((conversation) => (
            <div
              key={conversation.user.id}
              onClick={() => {
                setSelectedUser(conversation.user);
                fetchMessages(conversation.user.id);
                markMessagesAsRead(conversation.user.id);
              }}
              className={`p-4 cursor-pointer hover:bg-gray-100 rounded-lg mb-2 ${
                selectedUser?.id === conversation.user.id ? "bg-blue-50" : ""
              }`}
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <span className="font-bold">{conversation.user.username}</span>
                  {conversation.messages.some(
                    (msg) => !msg.isRead && msg.senderId === conversation.user.id
                  ) && (
                    <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full mr-2">
                      جديد
                    </span>
                  )}
                </div>
                <span className="text-gray-500 text-sm">
                  {new Date(conversation.messages[0]?.createdAt).toLocaleDateString('ar-SA')}
                </span>
              </div>
              <p className="text-gray-600 text-sm truncate">
                {conversation.messages[0]?.content}
              </p>
            </div>
          ))}
        </div>

        {/* منطقة المحادثة */}
        <div className="flex-1 flex flex-col border-l border-gray-200">
          {selectedUser ? (
            <>
              <div className="p-4 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold">{selectedUser.username}</h3>
                  <Link
                    href={`/profile/${selectedUser.id}`}
                    className="text-blue-500 hover:underline"
                  >
                    عرض الملف الشخصي
                  </Link>
                </div>
              </div>

              <div className="flex-1 p-4 overflow-y-auto">
                {renderMessages()}
              </div>

              <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
                {replyingTo && (
                  <div className="mb-2 p-2 bg-gray-100 rounded-lg">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-sm font-bold">رد على {replyingTo.sender.username}</span>
                        <p className="text-sm text-gray-600">{replyingTo.content}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReplyingTo(null)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder={replyingTo ? "اكتب ردك هنا..." : "اكتب رسالتك هنا..."}
                    className="flex-1 p-2 border rounded-lg"
                  />
                  <button
                    type="submit"
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                  >
                    إرسال
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              اختر محادثة للبدء
            </div>
          )}
        </div>
      </div>

      {error && conversations.length === 0 && (
        <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
    </div>
  );
}