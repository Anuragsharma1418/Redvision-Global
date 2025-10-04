import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  fetchPosts,
  addPost,
  updatePost,
  deletePost,
} from "../store/postsSlice";
import Card from "../components/Card";
import Hero from "../components/Hero";
import axios from "axios";

const Home = () => {
  const dispatch = useDispatch();
  const { posts, loading } = useSelector((state) => state.posts);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (posts.length === 0) {
      dispatch(fetchPosts());
    }
  }, [dispatch, posts.length]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title || !body) return alert("Fill all fields");

    const newPost = { id: Date.now(), title, body };
    dispatch(addPost(newPost));

    axios.post("https://jsonplaceholder.typicode.com/posts", newPost);

    setTitle("");
    setBody("");
  };

  const handleDelete = (id) => {
    dispatch(deletePost(id));
    axios.delete(`https://jsonplaceholder.typicode.com/posts/${id}`);
  };

  const handleEdit = (id) => {
    const postToEdit = posts.find((p) => p.id === id);
    if (postToEdit) {
      setEditingId(id);
      setEditTitle(postToEdit.title);
      setEditBody(postToEdit.body);
      setShowModal(true);
    }
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    if (!editTitle || !editBody) return alert("Fill all fields");

    const updatedPost = { id: editingId, title: editTitle, body: editBody };
    dispatch(updatePost(updatedPost));
    axios.put(
      `https://jsonplaceholder.typicode.com/posts/${editingId}`,
      updatedPost
    );

    setShowModal(false);
    setEditingId(null);
    setEditTitle("");
    setEditBody("");
  };

  if (loading)
    return <div className="text-center mt-10 text-xl">Loading...</div>;

  return (
    <div>
      <Hero />

      <div className="max-w-xl mx-auto my-6 bg-orange-50 border-1 shadow-md rounded p-6">
        <h2 className="text-2xl font-bold mb-4">Add New Card</h2>
        <form onSubmit={handleAdd} className="space-y-4">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-2 border rounded"
          />
          <textarea
            placeholder="Description"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full p-2 border rounded"
          ></textarea>
          <button
            type="submit"
            className="bg-indigo-500 cursor-pointer text-white px-4 py-2 rounded w-full"
          >
            Add Card
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 p-6">
        {posts.map((post) => (
          <Card
            key={post.id}
            data={post}
            handleDelete={handleDelete}
            handleEdit={handleEdit}
          />
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h2 className="text-2xl font-bold mb-4">Edit Card</h2>
            <form onSubmit={handleUpdate} className="space-y-4">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full p-2 border rounded"
              />
              <textarea
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                className="w-full p-2 border rounded"
              ></textarea>
              <button
                type="submit"
                className="bg-indigo-500 cursor-pointer text-white px-4 py-2 rounded w-full"
              >
                Update
              </button>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="bg-red-600 cursor-pointer text-white px-4 py-2 rounded w-full mt-2"
              >
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
