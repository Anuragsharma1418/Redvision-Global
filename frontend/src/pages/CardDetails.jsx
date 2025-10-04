import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { fetchPosts } from "../store/postsSlice";

const CardDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { posts, loading } = useSelector((state) => state.posts);
  const [post, setPost] = useState(null);

  useEffect(() => {
    if (posts.length === 0) {
      dispatch(fetchPosts());
    } else {
      const found = posts.find((p) => p.id === parseInt(id));
      if (found) setPost(found);
    }
  }, [dispatch, posts, id]);

  useEffect(() => {
    if (posts.length > 0 && !post) {
      const found = posts.find((p) => p.id === parseInt(id));
      setPost(found);
    }
  }, [posts, post, id]);

  if (loading || !post) {
    return (
      <div className="text-center mt-10 text-xl font-semibold">Loading...</div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="bg-white shadow-2xl rounded-3xl p-8 max-w-3xl w-full animate-fadeIn">
        <div className="mb-6 border-b-2 border-indigo-300 pb-4">
          <h1 className="text-4xl font-extrabold text-gray-800 mb-2">
            {post.title}
          </h1>
          <p className="text-gray-500 text-sm">Post ID: {post.id}</p>
        </div>
        <p className="text-gray-700 text-lg leading-relaxed">{post.body}</p>

        <div className="mt-8 text-right">
          <Link
            to="/user"
            className="inline-block bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-2 rounded-full transition"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CardDetails;
