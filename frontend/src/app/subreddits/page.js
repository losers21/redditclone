"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";

export default function Subreddits() {
  const [subreddits, setSubreddits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newSubreddit, setNewSubreddit] = useState({
    name: "",
    description: "",
    rules: ""
  });
  const router = useRouter();

  useEffect(() => {
    fetchSubreddits();
  }, []);

  const fetchSubreddits = async () => {
    try {
      const response = await axios.get("http://localhost:4000/subreddits", { withCredentials: true });
      setSubreddits(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء جلب المنتديات");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubreddit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:4000/subreddits", newSubreddit, { withCredentials: true });
      setShowCreateForm(false);
      setNewSubreddit({ name: "", description: "", rules: "" });
      fetchSubreddits();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء إنشاء المنتدى");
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">المنتديات</h1>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="btn btn-primary"
        >
          {showCreateForm ? "إلغاء" : "إنشاء منتدى جديد"}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {showCreateForm && (
        <form onSubmit={handleCreateSubreddit} className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-bold mb-4">إنشاء منتدى جديد</h2>
          <div className="space-y-4">
            <div>
              <label className="block mb-2">اسم المنتدى</label>
              <input
                type="text"
                value={newSubreddit.name}
                onChange={(e) => setNewSubreddit({ ...newSubreddit, name: e.target.value })}
                required
                className="input"
              />
            </div>
            <div>
              <label className="block mb-2">الوصف</label>
              <textarea
                value={newSubreddit.description}
                onChange={(e) => setNewSubreddit({ ...newSubreddit, description: e.target.value })}
                className="input"
                rows="3"
              />
            </div>
            <div>
              <label className="block mb-2">القواعد</label>
              <textarea
                value={newSubreddit.rules}
                onChange={(e) => setNewSubreddit({ ...newSubreddit, rules: e.target.value })}
                className="input"
                rows="3"
              />
            </div>
            <button type="submit" className="btn btn-primary">
              إنشاء المنتدى
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subreddits.map((subreddit) => (
          <Link
            key={subreddit.id}
            href={`/subreddits/${subreddit.id}`}
            className="block bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition"
          >
            <h2 className="text-xl font-bold mb-2">{subreddit.name}</h2>
            <p className="text-gray-600 mb-4">{subreddit.description}</p>
            <div className="flex justify-between text-sm text-gray-500">
              <span>{subreddit._count?.posts || 0} منشور</span>
              <span>{subreddit._count?.moderators || 0} مشرف</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}