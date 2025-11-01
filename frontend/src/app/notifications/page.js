"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get("http://localhost:4000/notifications", {
        withCredentials: true
      });
      setNotifications(response.data);
      console.log("الإشعارات:", response.data);
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء جلب الإشعارات");
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationClick = async (notification) => {
    try {
      console.log("تم النقر على الإشعار:", notification);
      
      // تحديث حالة القراءة
      await axios.patch(
        `http://localhost:4000/notifications/${notification.id}`,
        {},
        { withCredentials: true }
      );

      // توجيه المستخدم حسب نوع الإشعار
      let targetPath = "/";
      
      switch (notification.sourceType) {
        case "post":
          // التأكد من أن sourceId هو رقم صحيح
          const postId = parseInt(notification.sourceId);
          if (!isNaN(postId) && postId > 0) {
            console.log("توجيه إلى صفحة المنشور:", postId);
            targetPath = `/posts/${postId}`;
          } else {
            console.error("معرف المنشور غير صالح:", notification.sourceId);
            setError("معرف المنشور غير صالح");
            return;
          }
          break;
        case "comment":
          // Now comments also use the post ID directly
          const commentPostId = parseInt(notification.sourceId);
          if (!isNaN(commentPostId) && commentPostId > 0) {
            console.log("توجيه إلى صفحة المنشور للتعليق:", commentPostId);
            targetPath = `/posts/${commentPostId}`;
          } else {
            console.error("معرف المنشور غير صالح:", notification.sourceId);
            setError("معرف المنشور غير صالح");
            return;
          }
          break;
        case "message":
          targetPath = `/messages?userId=${notification.sourceId}`;
          break;
        case "subreddit":
          targetPath = `/subreddits/${notification.sourceId}`;
          break;
        case "user":
          targetPath = `/profile/${notification.sourceId}`;
          break;
        default:
          console.warn("نوع إشعار غير معروف:", notification.sourceType);
          return;
      }
      
      // التنقل إلى الصفحة المستهدفة
      console.log("الانتقال إلى:", targetPath);
      router.push(targetPath);
    } catch (err) {
      console.error("خطأ في معالجة الإشعار:", err);
      setError(err.response?.data?.message || "حدث خطأ أثناء معالجة الإشعار");
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "message":
        return "💬";
      case "comment":
        return "💭";
      case "vote":
        return "👍";
      case "follow":
        return "👥";
      case "moderator":
        return "👮";
      default:
        return "📢";
    }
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
      <h1 className="text-2xl font-bold mb-6">الإشعارات</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {notifications.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          لا توجد إشعارات جديدة
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => handleNotificationClick(notification)}
              className={`p-4 rounded-lg cursor-pointer transition ${
                notification.isRead
                  ? "bg-white hover:bg-gray-50"
                  : "bg-blue-50 hover:bg-blue-100"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">
                  {getNotificationIcon(notification.type)}
                </span>
                <div className="flex-1">
                  <p className="text-gray-800">{notification.content}</p>
                  <span className="text-sm text-gray-500">
                    {new Date(notification.createdAt).toLocaleString("ar-SA")}
                  </span>
                </div>
                {!notification.isRead && (
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
} 