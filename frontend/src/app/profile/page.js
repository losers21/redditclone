//src/app/profile/page.js
"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";

const Profile = () => {
const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
 const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

 useEffect(() => {
  const fetchUserData = async () => {
  try {
        // جلب بيانات المستخدم
const userResponse = await axios.get("http://localhost:4000/me", {
withCredentials: true,
 });
setUser(userResponse.data);

        // جلب المنشورات
        const postsResponse = await axios.get(
          `http://localhost:4000/users/${userResponse.data.id}/posts`,
  { withCredentials: true }
 );
        setPosts(postsResponse.data);

        // جلب التعليقات
        const commentsResponse = await axios.get(
          `http://localhost:4000/users/${userResponse.data.id}/comments`,
 { withCredentials: true }
 );
        setComments(commentsResponse.data);
 } catch (err) {
        setError(err.response?.data?.message || "حدث خطأ أثناء تحميل البيانات");
      } finally {
        setLoading(false);
 }
};

  fetchUserData();
 }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

 return (
    <div className="container mx-auto p-4">
{user ? (
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h1 className="text-2xl font-bold mb-4">الملف الشخصي</h1>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-gray-600">اسم المستخدم</p>
                <p className="font-semibold">{user.username}</p>
              </div>
              <div>
                <p className="text-gray-600">البريد الإلكتروني</p>
                <p className="font-semibold">{user.email}</p>
              </div>
              <div>
                <p className="text-gray-600">النقاط</p>
                <p className="font-semibold">{user.karma}</p>
              </div>
              <div>
                <p className="text-gray-600">تاريخ التسجيل</p>
                <p className="font-semibold">
                  {new Date(user.createdAt).toLocaleDateString("ar-SA")}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center mb-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-600">المنشورات</p>
                <p className="text-xl font-bold">{user._count.posts}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-600">التعليقات</p>
                <p className="text-xl font-bold">{user._count.comments}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-600">المتابعون</p>
                <p className="text-xl font-bold">{user._count.followers}</p>
              </div>
            </div>

            <Link
              href="/settings"
              className="inline-block bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
            >
              تعديل الملف الشخصي
            </Link>
          </div>

          {/* عرض المنشورات */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">آخر المنشورات</h2>
            {posts && posts.length > 0 ? (
              <div className="space-y-4">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    className="border-b pb-4 last:border-b-0 last:pb-0"
                  >
                    <Link
                      href={`/posts/${post.id}`}
                      className="text-blue-500 hover:underline"
                    >
                      <h3 className="font-semibold">{post.title}</h3>
                    </Link>
                    <p className="text-gray-600 text-sm">
                      {new Date(post.createdAt).toLocaleDateString("ar-SA")}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">لا توجد منشورات</p>
            )}
          </div>

          {/* عرض التعليقات */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">آخر التعليقات</h2>
            {comments && comments.length > 0 ? (
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="border-b pb-4 last:border-b-0 last:pb-0"
                  >
                    <Link
                      href={`/posts/${comment.postId}`}
                      className="text-blue-500 hover:underline"
                    >
                      <p className="text-gray-800">{comment.content}</p>
                    </Link>
                    <p className="text-gray-600 text-sm">
                      {new Date(comment.createdAt).toLocaleDateString("ar-SA")}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">لا توجد تعليقات</p>
            )}
          </div>
        </div>
 ) : (
  <p>جارٍ تحميل بيانات المستخدم...</p>
 )}
 </div>
 );
};

export default Profile;