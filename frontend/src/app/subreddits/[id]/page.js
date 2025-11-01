"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import axios from "axios";
import Link from "next/link";

export default function SubredditPage() {
  const [subreddit, setSubreddit] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showModeratorForm, setShowModeratorForm] = useState(false);
  const [newPost, setNewPost] = useState({
    title: "",
    content: ""
  });
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [newModeratorUsername, setNewModeratorUsername] = useState("");
  const [newModeratorRole, setNewModeratorRole] = useState("MODERATOR");
  const [newModeratorPermissions, setNewModeratorPermissions] = useState([]);
  const [simpleMode, setSimpleMode] = useState(true);
  const [showUserActions, setShowUserActions] = useState(null);
  const [showEditPost, setShowEditPost] = useState(null);
  const [editPostTitle, setEditPostTitle] = useState("");
  const [editPostContent, setEditPostContent] = useState("");
  const [editPostMedia, setEditPostMedia] = useState([]);
  const [editPostMediaToDelete, setEditPostMediaToDelete] = useState([]);
  const [editUploadLoading, setEditUploadLoading] = useState(false);
  const [editUploadError, setEditUploadError] = useState("");
  const [success, setSuccess] = useState("");
  const [showSubscribers, setShowSubscribers] = useState(false);
  const [subscribers, setSubscribers] = useState([]);
  const [loadingSubscribers, setLoadingSubscribers] = useState(false);
  const router = useRouter();
  const { id } = useParams();

  const permissions = [
    {
      id: "MANAGE_POSTS",
      label: "إدارة المنشورات",
      description: "يمكنه حذف وتعديل المنشورات في المنتدى"
    },
    {
      id: "MANAGE_COMMENTS",
      label: "إدارة التعليقات",
      description: "يمكنه حذف وتعديل التعليقات في المنتدى"
    },
    {
      id: "MANAGE_MODERATORS",
      label: "إدارة المشرفين",
      description: "يمكنه إضافة وإزالة المشرفين وتعديل صلاحياتهم"
    },
    {
      id: "MANAGE_USERS",
      label: "إدارة المستخدمين",
      description: "يمكنه حظر وإلغاء حظر المستخدمين في المنتدى"
    },
    {
      id: "ALL",
      label: "جميع الصلاحيات",
      description: "يمتلك جميع الصلاحيات في المنتدى"
    }
  ];

  useEffect(() => {
    fetchSubredditData();

    // Set up axios default headers
    const token = localStorage.getItem('authToken');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, [id]);

  const fetchSubredditData = async () => {
    try {
      const [subredditResponse, postsResponse] = await Promise.all([
        axios.get(`http://localhost:4000/subreddits/${id}`, {
          withCredentials: true
        }),
        axios.get(`http://localhost:4000/subreddits/${id}/posts`, {
          withCredentials: true
        })
      ]);
      
      // Get current user data to check admin status
      const userResponse = await axios.get('http://localhost:4000/me', {
        withCredentials: true
      });
      
      console.log('Current user response:', userResponse.data);
      
      const subredditData = subredditResponse.data;
      subredditData.currentUser = userResponse.data;
      
      // Find the current user's moderator record
      const currentUserModerator = subredditData.moderators?.find(m => 
        m.userId === userResponse.data.id
      );
      
      console.log('Current user moderator record:', currentUserModerator);
      
      // Check if user is a moderator and permissions
      const isModerator = !!currentUserModerator;
      
      // Determine specific permissions
      const canManagePosts = currentUserModerator?.role === "OWNER" || 
                            currentUserModerator?.permissions?.includes("ALL") || 
                            currentUserModerator?.permissions?.includes("MANAGE_POSTS");
                            
      const canManageComments = currentUserModerator?.role === "OWNER" || 
                               currentUserModerator?.permissions?.includes("ALL") || 
                               currentUserModerator?.permissions?.includes("MANAGE_COMMENTS");
                               
      const canManageModerators = currentUserModerator?.role === "OWNER" || 
                                 currentUserModerator?.permissions?.includes("ALL") || 
                                 currentUserModerator?.permissions?.includes("MANAGE_MODERATORS");
                                 
      const canManageUsers = currentUserModerator?.role === "OWNER" || 
                            currentUserModerator?.permissions?.includes("ALL") || 
                            currentUserModerator?.permissions?.includes("MANAGE_USERS");
      
      subredditData.isModerator = isModerator;
      subredditData.canManagePosts = canManagePosts;
      subredditData.canManageComments = canManageComments;
      subredditData.canManageModerators = canManageModerators;
      subredditData.canManageUsers = canManageUsers;
      
      // Check if user is admin or owner
      const isOwner = currentUserModerator?.role === "OWNER";
      subredditData.isAdmin = userResponse.data.isAdmin || isOwner;
      
      // Check if user is subscribed
      subredditData.isSubscribed = subredditData.isSubscribed || false;
      
      console.log('Subreddit Data:', {
        isModerator,
        isAdmin: userResponse.data.isAdmin,
        isSubscribed: subredditData.isSubscribed,
        moderators: subredditData.moderators,
        currentUser: userResponse.data,
        canManageModerators,
        canManageComments,
        canManagePosts,
        canManageUsers
      });
      
      setSubreddit(subredditData);
      setPosts(postsResponse.data);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.response?.data?.message || "حدث خطأ أثناء جلب البيانات");
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    try {
      setError("");
      
      const formData = new FormData();
      formData.append('title', newPost.title);
      formData.append('content', newPost.content);
      formData.append('subredditId', parseInt(id));
      
      // إضافة الملفات المحملة إلى طلب المنشور
      uploadedFiles.forEach(file => {
        if (file.localFile) {
          formData.append('files', file.localFile);
        }
      });
      
      await axios.post(
        `http://localhost:4000/posts`,
        formData,
        { 
          withCredentials: true,
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      
      setShowCreatePost(false);
      setNewPost({ title: "", content: "" });
      setUploadedFiles([]);
      fetchSubredditData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء إنشاء المنشور");
    }
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    setUploadLoading(true);
    setUploadError("");
    
    // إضافة الملفات مؤقتًا مع معاينة
    const newFiles = files.map(file => {
      const fileType = file.type.startsWith('image/') ? 'image' : 
                       file.type.startsWith('video/') ? 'video' : 'other';
                       
      if (fileType === 'other') {
        setUploadError("نوع الملف غير مدعوم. الأنواع المدعومة هي الصور والفيديوهات فقط.");
        return null;
      }
      
      const previewUrl = URL.createObjectURL(file);
      
      return {
        localFile: file,
        type: fileType,
        name: file.name,
        size: file.size,
        previewUrl
      };
    }).filter(file => file !== null);
    
    setUploadedFiles(prev => [...prev, ...newFiles]);
    setUploadLoading(false);
  };

  const handleRemoveFile = (index) => {
    setUploadedFiles(prev => {
      const newFiles = [...prev];
      // إلغاء عنوان المعاينة لتحرير الذاكرة
      if (newFiles[index].previewUrl) {
        URL.revokeObjectURL(newFiles[index].previewUrl);
      }
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const handlePermissionChange = (permissionId) => {
    setNewModeratorPermissions(prev => {
      // Special handling for ALL permission
      if (permissionId === "ALL") {
        // If ALL was already selected, unselect it
        if (prev.includes("ALL")) {
          return [];
        }
        // If ALL is being selected, return only ALL
        return ["ALL"];
      }
      
      // For other permissions
      const newPermissions = prev.includes(permissionId)
        ? prev.filter(p => p !== permissionId) // Remove permission if already selected
        : [...prev, permissionId]; // Add permission if not selected
      
      // Always ensure ALL is removed when selecting individual permissions
      return newPermissions.filter(p => p !== "ALL");
    });
  };

  const handleAddModerator = async () => {
    try {
      setError("");
      setSuccess("");
      
      if (!newModeratorUsername) {
        setError("يرجى إدخال اسم المستخدم");
        return;
      }
      
      // If using simple mode, set default permissions to MANAGE_POSTS
      const permissions = simpleMode ? ["MANAGE_POSTS"] : newModeratorPermissions;
      
      if (!simpleMode && permissions.length === 0) {
        setError("يرجى اختيار الصلاحيات");
        return;
      }

      // Try to get token from localStorage if cookie isn't being sent
      const token = localStorage.getItem('authToken');
      const headers = {
        'Content-Type': 'application/json'
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      console.log("Sending moderator data:", {
        username: newModeratorUsername,
        role: newModeratorRole,
        permissions: permissions
      });

      const response = await axios.post(
        `http://localhost:4000/subreddits/${id}/moderators`,
        {
          username: newModeratorUsername,
          role: newModeratorRole,
          permissions: permissions
        },
        { 
          withCredentials: true,
          headers
        }
      );

      // Handle both new and existing moderator cases
      if (response.data.alreadyExists) {
        setSuccess(`${newModeratorUsername} مشرف بالفعل في هذا المنتدى`);
      } else {
        setSuccess("تمت إضافة المشرف بنجاح");
      }
      
      setShowModeratorForm(false);
      setNewModeratorUsername("");
      setNewModeratorPermissions([]);
      fetchSubredditData();
    } catch (err) {
      console.error('Error adding moderator:', err);
      const errorMessage = err.response?.data?.message || "حدث خطأ أثناء إضافة المشرف";
      console.error('Error response:', err.response?.data);
      setError(errorMessage);
    }
  };

  const handleRemoveModerator = async (moderatorId) => {
    try {
      setError("");
      setSuccess("");
      
      await axios.delete(
        `http://localhost:4000/subreddits/${id}/moderators/${moderatorId}`,
        { withCredentials: true }
      );

      setSuccess("تمت إزالة المشرف بنجاح");
      fetchSubredditData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء إزالة المشرف");
    }
  };

  const handleBanUser = async (userId) => {
    try {
      setError("");
      setSuccess("");
      
      const reason = prompt("يرجى إدخال سبب الحظر:");
      if (!reason) return;

      await axios.post(
        `http://localhost:4000/subreddits/${id}/ban`,
        {
          userId,
          reason
        },
        { withCredentials: true }
      );

      setSuccess("تم حظر المستخدم بنجاح");
      setShowUserActions(null);
      fetchSubredditData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء حظر المستخدم");
    }
  };

  const handleUnbanUser = async (userId) => {
    try {
      setError("");
      setSuccess("");
      
      await axios.delete(
        `http://localhost:4000/subreddits/${id}/ban/${userId}`,
        { withCredentials: true }
      );

      setSuccess("تم إلغاء حظر المستخدم بنجاح");
      fetchSubredditData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء إلغاء حظر المستخدم");
    }
  };

  const handleEditPost = async (postId) => {
    try {
      setError("");
      setSuccess("");
      
      if (!editPostTitle || !editPostContent) {
        setError("يرجى إدخال العنوان والمحتوى");
        return;
      }

      const formData = new FormData();
      formData.append('title', editPostTitle);
      formData.append('content', editPostContent);
      
      // إضافة معرفات الوسائط المراد حذفها
      if (editPostMediaToDelete.length > 0) {
        formData.append('deleteMediaIds', JSON.stringify(editPostMediaToDelete));
      }
      
      // إضافة الملفات الجديدة للتحميل
      editPostMedia.forEach(media => {
        if (media.localFile) {
          formData.append('files', media.localFile);
        }
      });

      await axios.put(
        `http://localhost:4000/posts/${postId}`,
        formData,
        { 
          withCredentials: true,
          headers: {
            'Content-Type': 'multipart/form-data'
          } 
        }
      );

      setSuccess("تم تعديل المنشور بنجاح");
      setShowEditPost(null);
      setEditPostTitle("");
      setEditPostContent("");
      setEditPostMedia([]);
      setEditPostMediaToDelete([]);
      fetchSubredditData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء تعديل المنشور");
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      setError("");
      setSuccess("");
      
      if (!confirm("هل أنت متأكد من حذف هذا المنشور؟")) return;

      await axios.delete(
        `http://localhost:4000/posts/${postId}`,
        { withCredentials: true }
      );

      setSuccess("تم حذف المنشور بنجاح");
      fetchSubredditData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء حذف المنشور");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      setError("");
      setSuccess("");
      
      if (!confirm("هل أنت متأكد من حذف هذا التعليق؟")) return;

      await axios.delete(
        `http://localhost:4000/comments/${commentId}`,
        { withCredentials: true }
      );

      setSuccess("تم حذف التعليق بنجاح");
      fetchSubredditData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء حذف التعليق");
    }
  };

  const handleEditComment = async (commentId, content) => {
    try {
      setError("");
      setSuccess("");
      
      if (!content) {
        setError("يرجى إدخال محتوى التعليق");
        return;
      }

      await axios.put(
        `http://localhost:4000/comments/${commentId}`,
        { content },
        { withCredentials: true }
      );

      setSuccess("تم تعديل التعليق بنجاح");
      fetchSubredditData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء تعديل التعليق");
    }
  };

  const handleSubscribe = async () => {
    try {
      setError("");
      setSuccess("");
      
      await axios.post(
        `http://localhost:4000/subreddits/${id}/subscribe`,
        {},
        { withCredentials: true }
      );

      setSuccess("تم الاشتراك بنجاح");
      fetchSubredditData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء الاشتراك");
    }
  };

  const handleUnsubscribe = async () => {
    try {
      setError("");
      setSuccess("");
      
      await axios.delete(
        `http://localhost:4000/subreddits/${id}/subscribe`,
        { withCredentials: true }
      );

      setSuccess("تم إلغاء الاشتراك بنجاح");
      fetchSubredditData();
    } catch (err) {
      setError(err.response?.data?.message || "حدث خطأ أثناء إلغاء الاشتراك");
    }
  };

  // إضافة دالة لجلب المشتركين في المنتدى
  const fetchSubscribers = async () => {
    try {
      setLoadingSubscribers(true);
      setError("");
      
      const response = await axios.get(`http://localhost:4000/subreddits/${id}/subscribers`, {
        withCredentials: true
      });
      
      setSubscribers(response.data);
    } catch (err) {
      console.error('Error fetching subscribers:', err);
      setError(err.response?.data?.message || "حدث خطأ أثناء جلب المشتركين");
    } finally {
      setLoadingSubscribers(false);
    }
  };

  // إضافة دالة لإزالة مشترك من المنتدى
  const handleRemoveSubscriber = async (subscriberId) => {
    try {
      setError("");
      setSuccess("");
      
      if (!confirm("هل أنت متأكد من إزالة هذا المشترك من المنتدى؟")) return;

      await axios.delete(
        `http://localhost:4000/subreddits/${id}/subscribers/${subscriberId}`,
        { withCredentials: true }
      );

      setSuccess("تم إزالة المشترك بنجاح");
      // حذف المشترك من القائمة المحلية
      setSubscribers(prev => prev.filter(subscriber => subscriber.id !== subscriberId));
    } catch (err) {
      console.error('Error removing subscriber:', err);
      setError(err.response?.data?.message || "حدث خطأ أثناء إزالة المشترك");
    }
  };

  // إضافة دالة لرفع الوسائط عند تعديل المنشور
  const handleEditFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    setEditUploadLoading(true);
    setEditUploadError("");
    
    // إضافة الملفات مؤقتًا مع معاينة
    const newFiles = files.map(file => {
      const fileType = file.type.startsWith('image/') ? 'image' : 
                       file.type.startsWith('video/') ? 'video' : 'other';
                       
      if (fileType === 'other') {
        setEditUploadError("نوع الملف غير مدعوم. الأنواع المدعومة هي الصور والفيديوهات فقط.");
        return null;
      }
      
      const previewUrl = URL.createObjectURL(file);
      
      return {
        localFile: file,
        type: fileType,
        name: file.name,
        size: file.size,
        previewUrl,
        isNew: true
      };
    }).filter(file => file !== null);
    
    setEditPostMedia(prev => [...prev, ...newFiles]);
    setEditUploadLoading(false);
  };

  // إضافة دالة لإزالة الوسائط أثناء تعديل المنشور
  const handleRemoveEditMedia = (index) => {
    setEditPostMedia(prev => {
      const newFiles = [...prev];
      const mediaToRemove = newFiles[index];
      
      // إذا كان هذا وسيط موجود بالفعل في قاعدة البيانات، أضفه إلى قائمة الحذف
      if (mediaToRemove.id && !mediaToRemove.isNew) {
        setEditPostMediaToDelete(prev => [...prev, mediaToRemove.id]);
      }
      
      // إلغاء عنوان المعاينة لتحرير الذاكرة إذا كان ملف محلي
      if (mediaToRemove.previewUrl) {
        URL.revokeObjectURL(mediaToRemove.previewUrl);
      }
      
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  // عند تعيين المنشور للتعديل، قم بتهيئة البيانات بما في ذلك الوسائط
  const preparePostForEdit = (post) => {
    setShowEditPost(post.id);
    setEditPostTitle(post.title);
    setEditPostContent(post.content);
    
    // تهيئة الوسائط الموجودة للتعديل
    if (post.media && post.media.length > 0) {
      setEditPostMedia(post.media.map(media => ({
        ...media,
        isNew: false
      })));
    } else {
      setEditPostMedia([]);
    }
    
    setEditPostMediaToDelete([]);
    setShowUserActions(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!subreddit) {
    return (
      <div className="container mx-auto p-4">
        <div className="text-red-500 text-center">
          <p className="text-xl mb-4">المنتدى غير موجود</p>
          <Link href="/subreddits" className="text-blue-500 hover:underline">
            العودة إلى المنتديات
          </Link>
        </div>
      </div>
    );
  }

  const isModerator = subreddit.isModerator;
  const isAdmin = subreddit.isAdmin;
  const canManageModerators = subreddit.canManageModerators;
  const canManagePosts = subreddit.canManagePosts;
  const canManageComments = subreddit.canManageComments;
  const canManageUsers = subreddit.canManageUsers;
  const shouldShowSubscribeButton = !isModerator && !isAdmin;
  const canCreatePost = isModerator || isAdmin || subreddit.isSubscribed;

  console.log('Button visibility:', {
    isModerator,
    isAdmin,
    canCreatePost,
    shouldShowSubscribeButton,
    canManageModerators,
    canManagePosts,
    canManageComments,
    canManageUsers
  });

  return (
    <div className="container mx-auto p-4 bg-red-50">
      <div className="bg-white rounded-lg shadow-md p-6 mb-6 border-2 border-red-500">
        <h1 className="text-2xl font-bold mb-2 text-red-700">{subreddit.name}</h1>
        <p className="text-gray-800 mb-4 font-medium">{subreddit.description}</p>
        {subreddit.rules && (
          <div className="mb-4">
            <h2 className="text-lg font-bold mb-2 text-red-700">قواعد المنتدى</h2>
            <p className="text-gray-800 font-medium">{subreddit.rules}</p>
          </div>
        )}
        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-800 font-medium">
            <span>{subreddit._count?.posts || 0} منشور</span>
            <span className="mx-2">•</span>
            <span>{subreddit._count?.moderators || 0} مشرف</span>
            <span className="mx-2">•</span>
            <span>{subreddit._count?.subscribers || 0} مشترك</span>
          </div>
          <div className="flex gap-2">
            {canManageModerators && (
              <button
                onClick={() => setShowModeratorForm(!showModeratorForm)}
                className="btn btn-secondary bg-red-600 hover:bg-red-700 text-white"
              >
                {showModeratorForm ? "إلغاء" : "إضافة مشرف"}
              </button>
            )}
            {(canManageUsers || isAdmin) && (
              <button
                onClick={() => {
                  setShowSubscribers(!showSubscribers);
                  if (!showSubscribers) {
                    fetchSubscribers();
                  }
                }}
                className="btn btn-secondary bg-red-600 hover:bg-red-700 text-white"
              >
                {showSubscribers ? "إغلاق قائمة المشتركين" : "إدارة المشتركين"}
              </button>
            )}
            {shouldShowSubscribeButton && (
              subreddit.isSubscribed ? (
                <button
                  onClick={() => {
                    handleUnsubscribe();
                  }}
                  className="btn btn-danger bg-red-600 hover:bg-red-700 text-white"
                >
                  إلغاء الاشتراك
                </button>
              ) : (
                <button
                  onClick={() => {
                    handleSubscribe();
                  }}
                  className="btn btn-success bg-red-600 hover:bg-red-700 text-white"
                >
                  اشتراك
                </button>
              )
            )}
            {canCreatePost && (
              <button
                onClick={() => setShowCreatePost(!showCreatePost)}
                className="btn btn-primary bg-red-600 hover:bg-red-700 text-white"
              >
                {showCreatePost ? "إلغاء" : "إنشاء منشور جديد"}
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border-2 border-red-500 text-red-700 px-4 py-3 rounded mb-4 font-medium">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-100 border-2 border-green-500 text-green-700 px-4 py-3 rounded mb-4 font-medium">
          {success}
        </div>
      )}

      {showModeratorForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">إضافة مشرف جديد</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  اسم المستخدم
                </label>
                <input
                  type="text"
                  value={newModeratorUsername}
                  onChange={(e) => setNewModeratorUsername(e.target.value)}
                  className="w-full px-3 py-2 border-2 border-red-300 rounded-lg focus:outline-none focus:border-red-500"
                  placeholder="أدخل اسم المستخدم"
                />
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="simple-mode"
                  checked={simpleMode}
                  onChange={() => setSimpleMode(!simpleMode)}
                  className="mr-2"
                />
                <label htmlFor="simple-mode" className="text-sm font-medium text-gray-700">
                  إضافة كمشرف بدون تحديد صلاحيات
                </label>
              </div>
              
              {!simpleMode && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      الدور
                    </label>
                    <select
                      value={newModeratorRole}
                      onChange={(e) => setNewModeratorRole(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-red-300 rounded-lg focus:outline-none focus:border-red-500"
                    >
                      <option value="MODERATOR">مشرف</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      الصلاحيات
                    </label>
                    <div className="space-y-2">
                      {permissions.map((permission) => (
                        <div key={permission.id} className="flex items-start">
                          <input
                            type="checkbox"
                            id={permission.id}
                            checked={newModeratorPermissions.includes(permission.id)}
                            onChange={() => handlePermissionChange(permission.id)}
                            className="mt-1"
                          />
                          <label htmlFor={permission.id} className="mr-2">
                            <div className="font-medium">{permission.label}</div>
                            <div className="text-sm text-gray-500">{permission.description}</div>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowModeratorForm(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleAddModerator}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  إضافة
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showCreatePost && (
        <form onSubmit={handleCreatePost} className="bg-white p-6 rounded-lg shadow-md mb-6 border-2 border-red-500">
          <h2 className="text-xl font-bold mb-4 text-red-700">إنشاء منشور جديد</h2>
          <div className="space-y-4">
            <div>
              <label className="block mb-2 font-medium text-gray-800">العنوان</label>
              <input
                type="text"
                value={newPost.title}
                onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                required
                className="input border-2 border-red-300 focus:border-red-500"
              />
            </div>
            <div>
              <label className="block mb-2 font-medium text-gray-800">المحتوى</label>
              <textarea
                value={newPost.content}
                onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                required
                className="input border-2 border-red-300 focus:border-red-500"
                rows="5"
              />
            </div>
            
            {/* إضافة قسم رفع الوسائط */}
            <div>
              <label className="block mb-2 font-medium text-gray-800">إضافة صور أو فيديوهات</label>
              <input 
                type="file" 
                multiple 
                accept="image/*,video/*"
                onChange={handleFileUpload}
                className="w-full border-2 border-red-300 p-2 rounded-lg"
              />
              
              {uploadLoading && (
                <div className="mt-2 flex items-center">
                  <div className="w-5 h-5 border-t-2 border-b-2 border-red-500 rounded-full animate-spin mr-2"></div>
                  <span>جاري تحميل الملفات...</span>
                </div>
              )}
              
              {uploadError && (
                <div className="mt-2 text-red-500">{uploadError}</div>
              )}
              
              {/* عرض الملفات المرفوعة */}
              {uploadedFiles.length > 0 && (
                <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="relative border rounded-lg overflow-hidden">
                      {file.type === 'image' ? (
                        <img 
                          src={file.previewUrl || file.url} 
                          alt={file.name || 'صورة المنشور'} 
                          className="w-full h-32 object-cover"
                        />
                      ) : file.type === 'video' ? (
                        <video 
                          src={file.previewUrl || file.url}
                          className="w-full h-32 object-cover"
                          controls
                        />
                      ) : (
                        <div className="w-full h-32 flex items-center justify-center bg-gray-100">
                          <span>ملف غير مدعوم</span>
                        </div>
                      )}
                      
                      <button 
                        type="button"
                        onClick={() => handleRemoveFile(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center"
                      >
                        ×
                      </button>
                      
                      <div className="p-2 text-xs truncate">
                        {file.name || 'ملف مرفوع'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <button type="submit" className="btn btn-primary bg-red-600 hover:bg-red-700 text-white">
              نشر المنشور
            </button>
          </div>
        </form>
      )}

      {showSubscribers && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6 border-2 border-red-500">
          <h2 className="text-xl font-bold mb-4 text-red-700">قائمة المشتركين</h2>
          
          {loadingSubscribers ? (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-500"></div>
            </div>
          ) : subscribers.length === 0 ? (
            <p className="text-gray-600">لا يوجد مشتركين في هذا المنتدى</p>
          ) : (
            <div className="space-y-2">
              {subscribers.map(subscriber => (
                <div key={subscriber.id} className="flex justify-between items-center p-3 hover:bg-red-50 rounded-lg transition">
                  <div className="flex items-center">
                    <span className="font-medium">{subscriber.username}</span>
                  </div>
                  <div>
                    {(canManageUsers || isAdmin) && (
                      <button
                        onClick={() => handleRemoveSubscriber(subscriber.id)}
                        className="text-red-600 hover:text-red-800 px-2 py-1 rounded"
                        title="إزالة المشترك"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="space-y-4">
        {posts.map((post) => (
          <div key={post.id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition border-2 border-red-500">
            <div className="flex justify-between items-start mb-4">
              <Link href={`/posts/${post.id}`} className="flex-grow">
                <div className="flex items-center gap-2 mb-2">
                  {post.isPinned && (
                    <span className="text-red-500">📌</span>
                  )}
                  <h2 className="text-xl font-bold text-red-700">{post.title}</h2>
                </div>
                <p className="text-gray-800 font-medium mb-4">{post.content}</p>
                
                {/* عرض وسائط المنشور */}
                {post.media && post.media.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {post.media.map((media, index) => (
                      <div key={index} className="border rounded-md overflow-hidden" style={{maxWidth: '200px'}}>
                        {media.type === 'image' ? (
                          <img 
                            src={media.url} 
                            alt={`صورة للمنشور ${index+1}`}
                            className="w-full h-auto max-h-40 object-cover"
                          />
                        ) : media.type === 'video' ? (
                          <video 
                            src={media.url}
                            className="w-full h-auto max-h-40"
                            controls
                          />
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </Link>
              {(canManagePosts || isAdmin || post.author.id === subreddit.currentUser?.id) && (
                <div className="flex gap-2 rtl:space-x-reverse">
                  <div className="relative">
                    <button
                      onClick={() => {
                        preparePostForEdit(post);
                      }}
                      className="btn btn-secondary bg-red-600 hover:bg-red-700 text-white btn-sm"
                    >
                      تعديل المنشور
                    </button>
                  </div>
                  {/* زر حذف المنشور يظهر للمشرفين بصلاحية أو الأدمن أو صاحب المنشور */}
                  {(canManagePosts || isAdmin) && (
                    <div className="relative">
                      <button
                        onClick={() => handleDeletePost(post.id)}
                        className="btn btn-danger bg-red-600 hover:bg-red-800 text-white btn-sm ml-2"
                      >
                        حذف المنشور
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="flex justify-between text-sm text-gray-800 font-medium">
              <span>بواسطة {post.author.username}</span>
              <span>{new Date(post.createdAt).toLocaleDateString('ar-SA')}</span>
            </div>
          </div>
        ))}
      </div>

      {showEditPost && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl border-2 border-red-500">
            <h2 className="text-xl font-bold mb-4 text-red-700">تعديل المنشور</h2>
            <div className="space-y-4">
              <div>
                <label className="block mb-2 font-medium text-gray-800">العنوان</label>
                <input
                  type="text"
                  value={editPostTitle}
                  onChange={(e) => setEditPostTitle(e.target.value)}
                  className="input w-full border-2 border-red-300 focus:border-red-500"
                />
              </div>
              <div>
                <label className="block mb-2 font-medium text-gray-800">المحتوى</label>
                <textarea
                  value={editPostContent}
                  onChange={(e) => setEditPostContent(e.target.value)}
                  className="input w-full border-2 border-red-300 focus:border-red-500"
                  rows="5"
                />
              </div>
              
              {/* قسم إدارة الوسائط */}
              <div>
                <label className="block mb-2 font-medium text-gray-800">الوسائط المرفقة</label>
                <input 
                  type="file" 
                  multiple 
                  accept="image/*,video/*"
                  onChange={handleEditFileUpload}
                  className="w-full border-2 border-red-300 p-2 rounded-lg"
                />
                
                {editUploadLoading && (
                  <div className="mt-2 flex items-center">
                    <div className="w-5 h-5 border-t-2 border-b-2 border-red-500 rounded-full animate-spin mr-2"></div>
                    <span>جاري تحميل الملفات...</span>
                  </div>
                )}
                
                {editUploadError && (
                  <div className="mt-2 text-red-500">{editUploadError}</div>
                )}
                
                {/* عرض الوسائط المرفقة */}
                {editPostMedia.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                    {editPostMedia.map((media, index) => (
                      <div key={index} className="relative border rounded-lg overflow-hidden">
                        {media.type === 'image' ? (
                          <img 
                            src={media.previewUrl || media.url} 
                            alt={media.name || 'صورة المنشور'} 
                            className="w-full h-32 object-cover"
                          />
                        ) : media.type === 'video' ? (
                          <video 
                            src={media.previewUrl || media.url}
                            className="w-full h-32 object-cover"
                            controls
                          />
                        ) : (
                          <div className="w-full h-32 flex items-center justify-center bg-gray-100">
                            <span>ملف غير مدعوم</span>
                          </div>
                        )}
                        
                        <button 
                          type="button"
                          onClick={() => handleRemoveEditMedia(index)}
                          className="absolute top-1 right-1 bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center"
                        >
                          ×
                        </button>
                        
                        {media.isNew && (
                          <div className="absolute bottom-0 left-0 bg-green-500 text-white text-xs px-2 py-1">
                            جديد
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    setShowEditPost(null);
                    setEditPostTitle("");
                    setEditPostContent("");
                    setEditPostMedia([]);
                    setEditPostMediaToDelete([]);
                  }}
                  className="btn btn-secondary bg-gray-200 hover:bg-gray-300 text-gray-800"
                >
                  إلغاء
                </button>
                <button
                  onClick={() => handleEditPost(showEditPost)}
                  className="btn btn-primary bg-red-600 hover:bg-red-700 text-white"
                >
                  حفظ التغييرات
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}





