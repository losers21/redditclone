"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import CommentVoteButtons from "@/app/components/CommentVoteButtons";

export default function PostPage() {
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newComment, setNewComment] = useState("");
  const [showReplyForm, setShowReplyForm] = useState(null);
  const [replyContent, setReplyContent] = useState("");
  const [currentUserPermissions, setCurrentUserPermissions] = useState({
    isModerator: false,
    canManageComments: false
  });
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    fetchPostData();
  }, [params.id]);

  // Handle redirect on error
  useEffect(() => {
    if (error) {
      const timeout = setTimeout(() => {
        router.push('/');
      }, 3000);
      
      return () => clearTimeout(timeout);
    }
  }, [error, router]);

  const fetchPostData = async () => {
    try {
      // التحقق من صحة معرف المنشور
      const postId = parseInt(params.id);
      if (isNaN(postId) || postId <= 0) {
        setError("معرف المنشور غير صالح");
        setLoading(false);
        return;
      }
      
      // تعيين حالة التحميل عند بدء طلب البيانات
      setLoading(true);
      console.log("بدء تحميل بيانات المنشور ID:", postId);
      
      // First, get the post data
      const postResponse = await axios.get(`http://localhost:4000/posts/${postId}`, {
        withCredentials: true
      });
      
      console.log("تم استلام بيانات المنشور:", postResponse.data.title);
      setPost(postResponse.data);
      
      // Then get comments and permissions in parallel
      const [commentsResponse, userResponse] = await Promise.all([
        axios.get(`http://localhost:4000/posts/${postId}/comments`, {
          withCredentials: true
        }),
        axios.get('http://localhost:4000/me', {
          withCredentials: true
        })
      ]);
      
      setComments(commentsResponse.data);
      
      // Now get the subreddit data since we have the subredditId
      if (postResponse.data && postResponse.data.subredditId) {
        const subredditResponse = await axios.get(
          `http://localhost:4000/subreddits/${postResponse.data.subredditId}`,
          { withCredentials: true }
        );
        
        if (subredditResponse.data) {
          const subredditData = subredditResponse.data;
          const currentUserId = userResponse.data.id;
          
          // Find the current user's moderator record
          const userModerator = subredditData.moderators?.find(m => m.userId === currentUserId);
          
          // Determine if user can manage comments
          const isAdmin = userResponse.data.isAdmin;
          const isModerator = !!userModerator;
          const isOwner = userModerator?.role === "OWNER";
          const canManageComments = isOwner || 
                                  isAdmin || 
                                  userModerator?.permissions?.includes("ALL") || 
                                  userModerator?.permissions?.includes("MANAGE_COMMENTS");
          
          setCurrentUserPermissions({
            isModerator,
            isAdmin,
            isOwner,
            canManageComments,
            userId: currentUserId
          });
          
          console.log('User Permissions:', {
            isModerator,
            isAdmin,
            isOwner,
            canManageComments,
            userId: currentUserId
          });
        }
      }
      
      // إنهاء حالة التحميل بعد نجاح جلب البيانات
      setLoading(false);
    } catch (err) {
      console.error("Error fetching post data:", err);
      if (err.response?.status === 404) {
        setError("المنشور غير موجود أو تم حذفه");
        setLoading(false);
      } else {
        setError(err.response?.data?.message || "حدث خطأ أثناء جلب البيانات");
        setLoading(false);
      }
    }
  };

  const handleVote = async (value) => {
    try {
      const postId = parseInt(params.id);
      if (isNaN(postId) || postId <= 0) {
        setError("معرف المنشور غير صالح");
        return;
      }
      
      await axios.post(
        `http://localhost:4000/posts/${postId}/vote`,
        { value },
        { withCredentials: true }
      );
      fetchPostData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء التصويت");
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    try {
      const postId = parseInt(params.id);
      if (isNaN(postId) || postId <= 0) {
        setError("معرف المنشور غير صالح");
        return;
      }
      
      await axios.post(
        `http://localhost:4000/posts/${postId}/comments`,
        { content: newComment },
        { withCredentials: true }
      );
      setNewComment("");
      fetchPostData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء إضافة التعليق");
    }
  };

  const handleAddReply = async (e, parentId) => {
    e.preventDefault();
    try {
      const postId = parseInt(params.id);
      if (isNaN(postId) || postId <= 0) {
        setError("معرف المنشور غير صالح");
        return;
      }
      
      await axios.post(
        `http://localhost:4000/posts/${postId}/comments`,
        { content: replyContent, parentId },
        { withCredentials: true }
      );
      setReplyContent("");
      setShowReplyForm(null);
      fetchPostData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء إضافة الرد");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await axios.delete(`http://localhost:4000/comments/${commentId}`, {
        withCredentials: true
      });
      fetchPostData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء حذف التعليق");
    }
  };

  const renderComments = (commentList, level = 0) => {
    return commentList.map((comment) => (
      <div key={comment.id} className={`ml-${level * 4} mb-4`}>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex justify-between items-start mb-2">
            <div>
              <Link href={`/profile/${comment.author.id}`} className="font-bold text-blue-500 hover:underline">
                {comment.author.username}
              </Link>
              <span className="text-gray-500 text-sm ml-2">
                {new Date(comment.createdAt).toLocaleDateString('ar-SA')}
              </span>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowReplyForm(showReplyForm === comment.id ? null : comment.id)}
                className="text-blue-500 hover:text-blue-700 flex items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M7.707 3.293a1 1 0 010 1.414L5.414 7H11a7 7 0 017 7v2a1 1 0 11-2 0v-2a5 5 0 00-5-5H5.414l2.293 2.293a1 1 0 11-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                رد
              </button>
              {/* Show delete button if user is author or has permissions */}
              {(comment.author.id === currentUserPermissions.userId || currentUserPermissions.canManageComments) && (
                <button
                  onClick={() => {
                    if (window.confirm("هل أنت متأكد من حذف هذا التعليق؟")) {
                      handleDeleteComment(comment.id);
                    }
                  }}
                  className="text-red-500 hover:text-red-700 flex items-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  حذف
                </button>
              )}
            </div>
          </div>
          <p className="text-gray-700 mb-2">{comment.content}</p>
          
          {/* أزرار التصويت على التعليق */}
          <div className="flex items-center justify-between">
            <CommentVoteButtons 
              commentId={comment.id}
              initialVoteCount={comment.voteCount || 0}
              initialUserVote={comment.userVote || 0}
              onVoteChange={(commentId, newVote, newCount) => {
                // تحديث التعليق محلياً
                setComments(prevComments => {
                  const updateComment = (commentsList) => {
                    return commentsList.map(c => {
                      if (c.id === commentId) {
                        return { ...c, voteCount: newCount, userVote: newVote };
                      }
                      if (c.replies && c.replies.length > 0) {
                        return { ...c, replies: updateComment(c.replies) };
                      }
                      return c;
                    });
                  };
                  return updateComment(prevComments);
                });
              }}
            />
          </div>
          
          {showReplyForm === comment.id && (
            <form onSubmit={(e) => handleAddReply(e, comment.id)} className="mt-2">
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                className="w-full p-2 border rounded"
                rows="2"
                placeholder="اكتب ردك هنا..."
                required
              />
              <div className="flex justify-end mt-2">
                <button
                  type="button"
                  onClick={() => setShowReplyForm(null)}
                  className="btn btn-secondary mr-2"
                >
                  إلغاء
                </button>
                <button type="submit" className="btn btn-primary">
                  إرسال الرد
                </button>
              </div>
            </form>
          )}
        </div>
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2 pr-4 border-r-2 border-gray-200">
            {renderComments(comment.replies, level + 1)}
          </div>
        )}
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

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="bg-red-100 border border-red-400 text-red-700 px-8 py-6 rounded-lg max-w-md text-center mb-6">
          <h2 className="text-xl font-bold mb-3">خطأ</h2>
          <p className="mb-4">{error}</p>
          <p className="text-sm text-gray-600 mb-4">سيتم توجيهك للصفحة الرئيسية خلال 3 ثوانٍ...</p>
          <button 
            onClick={() => router.push('/')}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded transition"
          >
            العودة للصفحة الرئيسية
          </button>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-start">
          <div className="flex flex-col items-center mr-4">
            <button
              onClick={() => handleVote(1)}
              className={`text-2xl ${post.userVote === 1 ? 'text-blue-500' : 'text-gray-400'}`}
            >
              ▲
            </button>
            <span className="font-bold">{post.voteCount}</span>
            <button
              onClick={() => handleVote(-1)}
              className={`text-2xl ${post.userVote === -1 ? 'text-red-500' : 'text-gray-400'}`}
            >
              ▼
            </button>
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold mb-2">{post.title}</h1>
            <div className="flex items-center text-gray-500 text-sm mb-4">
              <Link href={`/profile/${post.author.id}`} className="text-blue-500 hover:underline">
                بواسطة {post.author.username}
              </Link>
              <span className="mx-2">•</span>
              <span>{new Date(post.createdAt).toLocaleDateString('ar-SA')}</span>
              <span className="mx-2">•</span>
              <Link href={`/subreddits/${post.subredditId}`} className="text-blue-500 hover:underline">
                {post.subreddit.name}
              </Link>
            </div>
            <p className="text-gray-700 mb-4">{post.content}</p>
            
            {/* عرض وسائط المنشور */}
            {post.media && post.media.length > 0 && (
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {post.media.map((media, index) => (
                  <div key={index} className="border rounded-lg overflow-hidden">
                    {media.type === 'image' ? (
                      <img 
                        src={media.url} 
                        alt={`صورة للمنشور ${index+1}`}
                        className="w-full max-h-96 object-contain"
                      />
                    ) : media.type === 'video' ? (
                      <video 
                        src={media.url}
                        className="w-full max-h-96"
                        controls
                      />
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">التعليقات</h2>
        <form onSubmit={handleAddComment} className="mb-6">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="w-full p-2 border rounded mb-2"
            rows="3"
            placeholder="اكتب تعليقك هنا..."
            required
          />
          <button type="submit" className="btn btn-primary">
            إضافة تعليق
          </button>
        </form>

        <div className="space-y-4">
          {renderComments(comments)}
        </div>
      </div>
    </div>
  );
} 