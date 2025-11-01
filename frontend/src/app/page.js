// src/app/page.js
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";

export default function Home() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get("http://localhost:4000/me", { withCredentials: true });
        setUser(response.data);
      } catch (err) {
        setError("يرجى تسجيل الدخول للوصول إلى هذه الصفحة");
        router.push("/signin");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:4000/logout", {}, { withCredentials: true });
      router.push("/signin");
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء تسجيل الخروج");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-500 text-center">
          <p className="text-xl mb-4">{error}</p>
          <Link href="/signin" className="text-blue-500 hover:underline">
            تسجيل الدخول
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h1 className="text-2xl font-bold mb-4">مرحباً، {user?.username}!</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="text-center">
            <p className="text-gray-600">النقاط</p>
            <p className="text-xl font-bold">{user?.karma || 0}</p>
          </div>
          <div className="text-center">
            <p className="text-gray-600">المنشورات</p>
            <p className="text-xl font-bold">{user?._count?.posts || 0}</p>
          </div>
          <div className="text-center">
            <p className="text-gray-600">المتابعون</p>
            <p className="text-xl font-bold">{user?._count?.followers || 0}</p>
          </div>
          <div className="text-center">
            <p className="text-gray-600">المتابعين</p>
            <p className="text-xl font-bold">{user?._count?.following || 0}</p>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <Link 
          href="/subreddits" 
          className="block p-6 bg-blue-100 rounded-lg hover:bg-blue-200 transition"
        >
          <h2 className="text-xl font-bold mb-2">المنتديات</h2>
          <p>تصفح المنتديات والمنشورات</p>
        </Link>
        
        <Link 
          href="/profile" 
          className="block p-6 bg-green-100 rounded-lg hover:bg-green-200 transition"
        >
          <h2 className="text-xl font-bold mb-2">الملف الشخصي</h2>
          <p>إدارة حسابك وإعداداتك الشخصية</p>
        </Link>

        <Link 
          href="/messages" 
          className="block p-6 bg-purple-100 rounded-lg hover:bg-purple-200 transition"
        >
          <h2 className="text-xl font-bold mb-2">المحادثات</h2>
          <p>تواصل مع المستخدمين الآخرين</p>
        </Link>

        <Link 
          href="/notifications" 
          className="block p-6 bg-yellow-100 rounded-lg hover:bg-yellow-200 transition"
        >
          <h2 className="text-xl font-bold mb-2">الإشعارات</h2>
          <p>اطلع على آخر التحديثات والتفاعلات</p>
        </Link>
      </div>
      
      <button 
        onClick={handleLogout}
        className="bg-red-500 text-black px-6 py-2 rounded-lg hover:bg-red-600 transition"
      >
        تسجيل الخروج
      </button>
    </div>
  );
}