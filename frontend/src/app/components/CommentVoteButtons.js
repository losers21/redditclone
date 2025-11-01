'use client';

import { useState } from 'react';
import axios from 'axios';


export default function CommentVoteButtons({ 
  commentId, 
  initialVoteCount = 0, 
  initialUserVote = 0,
  onVoteChange 
}) {
  const [voteCount, setVoteCount] = useState(initialVoteCount);
  const [userVote, setUserVote] = useState(initialUserVote);
  const [isVoting, setIsVoting] = useState(false);

  const handleVote = async (value) => {
    if (isVoting) return;

    // إذا كان المستخدم يضغط على نفس التصويت، قم بإلغائه
    const newValue = userVote === value ? 0 : value;
    const voteDifference = newValue - userVote;

    try {
      setIsVoting(true);
      setVoteCount(prev => prev + voteDifference);
      setUserVote(newValue);

      if (onVoteChange) {
        onVoteChange(commentId, newValue, voteCount + voteDifference);
      }

      // إرسال التصويت للباك اند مباشرة
      await axios.post(
        `http://localhost:4000/api/comments/${commentId}/vote`,
        { value: newValue },
        { withCredentials: true }
      );
    } catch (error) {
      // في حالة الخطأ، إرجاع القيم للحالة السابقة
      setVoteCount(prev => prev - voteDifference);
      setUserVote(userVote);

      if (onVoteChange) {
        onVoteChange(commentId, userVote, voteCount);
      }
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <div className="flex items-center space-x-1 space-x-reverse">
      {/* Upvote Button */}
      <button
        onClick={() => handleVote(1)}
        disabled={isVoting}
        className={`p-1 rounded hover:bg-gray-100 transition-colors ${
          userVote === 1 
            ? 'text-orange-500 bg-orange-50' 
            : 'text-gray-500 hover:text-orange-500'
        } ${isVoting ? 'opacity-50 cursor-not-allowed' : ''}`}
        title="تصويت إيجابي"
      >
        <svg 
          className="w-4 h-4" 
          fill={userVote === 1 ? 'currentColor' : 'none'} 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M5 15l7-7 7 7" 
          />
        </svg>
      </button>

      {/* Vote Count */}
      <span className={`text-sm font-medium min-w-[20px] text-center ${
        userVote === 1 ? 'text-orange-500' : 
        userVote === -1 ? 'text-blue-500' : 
        'text-gray-600'
      }`}>
        {voteCount}
      </span>

      {/* Downvote Button */}
      <button
        onClick={() => handleVote(-1)}
        disabled={isVoting}
        className={`p-1 rounded hover:bg-gray-100 transition-colors ${
          userVote === -1 
            ? 'text-blue-500 bg-blue-50' 
            : 'text-gray-500 hover:text-blue-500'
        } ${isVoting ? 'opacity-50 cursor-not-allowed' : ''}`}
        title="تصويت سلبي"
      >
        <svg 
          className="w-4 h-4" 
          fill={userVote === -1 ? 'currentColor' : 'none'} 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M19 9l-7 7-7-7" 
          />
        </svg>
      </button>
    </div>
  );
}
