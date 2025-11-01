// src/app/signin/page.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");
      // استخدم axios بدلاً من fetch
      const response = await axios.post(
        "http://localhost:4000/signin",
        { email, password },
        { withCredentials: true }
      );
      // إذا نجح الطلب
      router.push("/");
    } catch (err) {
      setError(
        err.response?.data?.message || "خطأ أثناء تسجيل الدخول"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-md">
      <h1 className="text-2xl font-bold mb-6 text-center">تسجيل الدخول</h1>
      
      {message && <p className="text-green-500 mb-4">{message}</p>}
      {error && <p className="text-red-500 mb-4">{error}</p>}
      
      <form onSubmit={handleSubmit} className="space-y-4">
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
        
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          تسجيل الدخول
        </button>
      </form>
      
      <p className="mt-4 text-center">
        ليس لديك حساب؟{" "}
        <Link href="/signup" className="link">
          إنشاء حساب
        </Link>
      </p>
    </div>
  );
}
 
