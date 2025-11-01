//src/app/profile/[id]/page.js
"use client";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link"; // Import Link لتصفح الفيديوهات

export default function ProfilePage() {
  const router = useRouter();
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProfileData();
  }, [id]);

    const fetchProfileData = async () => {
      try {
      const [profileResponse, currentUserResponse] = await Promise.all([
        axios.get(`http://localhost:4000/users/${id}`, {
          withCredentials: true
        }),
        axios.get("http://localhost:4000/me", {
          withCredentials: true
        })
      ]);
      setProfile(profileResponse.data);
      setCurrentUser(currentUserResponse.data);
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء جلب البيانات");
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    try {
      if (profile.isFollowing) {
        await axios.delete(`http://localhost:4000/users/${id}/follow`, {
          withCredentials: true
        });
      } else {
        await axios.post(`http://localhost:4000/users/${id}/follow`, {}, {
          withCredentials: true
        });
      }
      fetchProfileData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء المتابعة");
    }
  };

  const handleStartChat = () => {
    router.push(`/messages?userId=${id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mx-auto p-4">
        <div className="text-red-500 text-center">
          <p className="text-xl mb-4">المستخدم غير موجود</p>
          <Link href="/" className="text-blue-500 hover:underline">
            العودة للصفحة الرئيسية
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
    <div>
            <h1 className="text-2xl font-bold mb-2">{profile.username}</h1>
            <p className="text-gray-600">تاريخ الانضمام: {new Date(profile.createdAt).toLocaleDateString('ar-SA')}</p>
          </div>
          {currentUser && currentUser.id !== profile.id && (
            <div className="flex gap-4">
              <button
                onClick={handleFollow}
                className={`px-4 py-2 rounded-lg ${
                  profile.isFollowing
                    ? "bg-gray-200 hover:bg-gray-300"
                    : "bg-blue-500 text-white hover:bg-blue-600"
                }`}
              >
                {profile.isFollowing ? "إلغاء المتابعة" : "متابعة"}
              </button>
              <button
                onClick={handleStartChat}
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
              >
                بدء محادثة
          </button>
        </div>
      )}
          {currentUser && currentUser.id === profile.id && (
            <div className="flex gap-4">
              <button
                onClick={() => router.push('/settings')}
                className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg"
              >
                تعديل الملف الشخصي
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <p className="text-gray-600">النقاط</p>
            <p className="text-xl font-bold">{profile.karma || 0}</p>
          </div>
          <div className="text-center">
            <p className="text-gray-600">المتابعون</p>
            <p className="text-xl font-bold">{profile._count?.followers || 0}</p>
          </div>
          <div className="text-center">
            <p className="text-gray-600">المتابَعون</p>
            <p className="text-xl font-bold">{profile._count?.following || 0}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <h2 className="text-xl font-bold mb-4">المنشورات الأخيرة</h2>
            {profile.posts?.length > 0 ? (
              <div className="space-y-4">
                {profile.posts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/posts/${post.id}`}
                    className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100"
                  >
                    <h3 className="font-bold mb-2">{post.title}</h3>
                    <p className="text-gray-600 text-sm">
                      {new Date(post.createdAt).toLocaleDateString('ar-SA')}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">لا توجد منشورات</p>
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">التعليقات الأخيرة</h2>
            {profile.comments?.length > 0 ? (
              <div className="space-y-4">
                {profile.comments.map((comment) => (
                  <Link
                    key={comment.id}
                    href={`/posts/${comment.postId}`}
                    className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100"
                  >
                    <p className="mb-2">{comment.content}</p>
                    <p className="text-gray-600 text-sm">
                      {new Date(comment.createdAt).toLocaleDateString('ar-SA')}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">لا توجد تعليقات</p>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
    </div>
  );
}
