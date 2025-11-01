// app/layout.js
"use client"

import './globals.css';
import { Inter } from "next/font/google";
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useRouter } from "next/navigation";
import axios from "axios";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }) {
  const router = useRouter();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const initializeSocket = async () => {
      try {
        // الحصول على التوكن من الخادم
        const response = await axios.get("http://localhost:4000/socket-token", {
          withCredentials: true
        });
        
        // تهيئة اتصال Socket.IO مع التوكن
        const newSocket = io("http://localhost:4000", {
          auth: {
            token: response.data.token
          }
        });

        // معالجة الإشعارات الجديدة
        newSocket.on("new_notification", (notification) => {
          // عرض الإشعار للمستخدم
          if ("Notification" in window) {
            if (Notification.permission === "granted") {
              new Notification("إشعار جديد", {
                body: notification.content,
                icon: "/favicon.ico"
              });
            } else if (Notification.permission !== "denied") {
              Notification.requestPermission().then(permission => {
                if (permission === "granted") {
                  new Notification("إشعار جديد", {
                    body: notification.content,
                    icon: "/favicon.ico"
                  });
                }
              });
            }
          }

          // تحديث عدد الإشعارات غير المقروءة في الواجهة
          const notificationCount = document.getElementById("notification-count");
          if (notificationCount) {
            const currentCount = parseInt(notificationCount.textContent) || 0;
            notificationCount.textContent = currentCount + 1;
            notificationCount.classList.remove("hidden");
          }
        });

        // معالجة الرسائل الجديدة
        newSocket.on("new_message", ({ message, notification }) => {
          // إذا كان المستخدم في صفحة المحادثات، قم بتحديث المحادثة
          if (window.location.pathname.startsWith("/messages")) {
            router.refresh();
          }
        });

        setSocket(newSocket);

        // طلب إذن الإشعارات عند تحميل الصفحة
        if ("Notification" in window && Notification.permission === "default") {
          Notification.requestPermission();
        }
      } catch (error) {
        console.error("Error initializing socket:", error);
      }
    };

    initializeSocket();

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [router]);

  return (
    <html lang="ar" dir="rtl">
      <body className={inter.className}>

            {children}
        
      </body>
    </html>
  );
}
