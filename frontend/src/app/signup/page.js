// src/app/signup/page.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";

export default function SignUp() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleSignUp = async (e) => {
    e.preventDefault();
    try {
      // استخدم axios مع endpoint الباك اند مباشرة
      const response = await axios.post(
        "http://localhost:4000/signup",
        { username, email, password },
        { withCredentials: true }
      );
      setMessage("تم إنشاء الحساب بنجاح");
      setError("");
      router.push("/signin");
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء التسجيل");
      setMessage("");
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-md">
      <h1 className="text-2xl font-bold mb-6 text-center">إنشاء حساب جديد</h1>
      
      {message && <p className="text-green-500 mb-4">{message}</p>}
      {error && <p className="text-red-500 mb-4">{error}</p>}
      
      <form onSubmit={handleSignUp} className="space-y-4">
        <div>
          <label className="block mb-2">اسم المستخدم</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="input"
          />
        </div>

        <div>
          <label className="block mb-2">البريد الإلكتروني</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="input"
          />
        </div>
        
        <div>
          <label className="block mb-2">كلمة المرور</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="input"
          />
        </div>
        
        <button type="submit" className="btn btn-primary w-full">
          إنشاء حساب
        </button>
      </form>
      
      <p className="mt-4 text-center">
        لديك حساب بالفعل؟{" "}
        <Link href="/signin" className="link">
          تسجيل الدخول
        </Link>
      </p>
    </div>
  );
}
