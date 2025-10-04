import React, { useEffect, useState } from "react";
import { Pencil, Trash2, Plus } from "lucide-react";
import axios from "axios";

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "user",
  });
  const [errors, setErrors] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const token =
    localStorage.getItem("token") || sessionStorage.getItem("token");

  const fetchUsers = () => {
    if (!token) return;
    axios
      .get("http://localhost:3000/api/admin/get", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setUsers(res.data.users))
      .catch((error) =>
        alert(error.response?.data?.message || "Failed to fetch users")
      );
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openModal = (user = null) => {
    setEditingUser(user);
    setFormData(
      user
        ? { name: user.name, email: user.email, role: user.role }
        : { name: "", email: "", role: "user" }
    );
    setErrors({});
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setErrors({});
  };

  const validateForm = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = "Name is required";
    if (!formData.email.trim()) errs.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      errs.email = "Invalid email format";
    if (!["user", "admin"].includes(formData.role))
      errs.role = "Role must be user or admin";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;
    const url = editingUser
      ? `http://localhost:3000/api/admin/update/${editingUser._id}`
      : "http://localhost:3000/api/admin/add";

    axios
      .post(url, formData, { headers: { Authorization: `Bearer ${token}` } })
      .then(() => {
        alert(editingUser ? "User updated" : "User added");
        fetchUsers();
        closeModal();
      })
      .catch((err) => alert(err.response?.data?.message || "Action failed"));
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    axios
      .post(
        `http://localhost:3000/api/admin/delete/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then(() => {
        alert("User deleted");
        fetchUsers();
      })
      .catch((err) =>
        alert(err.response?.data?.message || "Failed to delete user")
      );
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <aside
        className={`bg-gray-800 text-white p-4 md:w-64 w-[80%] fixed md:static top-0 left-0 md:min-h-screen h-full z-20 transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex justify-between items-center mb-6 md:hidden">
          <h2 className="text-xl font-bold">Admin Panel</h2>
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-white text-2xl"
          >
            &times;
          </button>
        </div>
        <h2 className="text-xl font-bold mb-6 hidden md:block">Admin Panel</h2>
        <ul>
          <li className="p-2 bg-gray-700 rounded mb-2">All Users</li>
        </ul>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black opacity-50 z-10 md:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      <main className="flex-1 p-4 md:p-6 ml-0">
        <button
          onClick={() => setSidebarOpen(true)}
          className="md:hidden mb-4 bg-gray-800 text-white p-2 rounded"
        >
          Menu
        </button>

        <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-2">
          <h1 className="text-2xl font-bold">All Users</h1>
          <button
            onClick={() => openModal()}
            className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 cursor-pointer"
          >
            <Plus size={18} /> Add User
          </button>
        </div>

        {users.length === 0 ? (
          <div className="text-center p-10 border rounded bg-gray-50">
            <p className="mb-4 text-gray-600">No users found.</p>
            <button
              onClick={() => openModal()}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Add First User
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto border rounded">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 border">Name</th>
                  <th className="p-3 border">Email</th>
                  <th className="p-3 border">Role</th>
                  <th className="p-3 border text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50">
                    <td className="p-3 border">{user.name}</td>
                    <td className="p-3 border">{user.email}</td>
                    <td className="p-3 border capitalize">{user.role}</td>
                    <td className="p-3 border text-center flex flex-col sm:flex-row justify-center gap-2">
                      <button
                        onClick={() => openModal(user)}
                        className="text-blue-600 hover:underline flex items-center gap-1 justify-center cursor-pointer"
                      >
                        <Pencil size={16} /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(user._id)}
                        className="text-red-600 hover:underline flex items-center gap-1 justify-center cursor-pointer"
                      >
                        <Trash2 size={16} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2">
            <div className="bg-white w-full max-w-md p-6 rounded-lg shadow-lg">
              <h2 className="text-xl font-bold mb-4">
                {editingUser ? "Edit User" : "Add User"}
              </h2>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full p-2 border rounded"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm">{errors.name}</p>
                )}

                <input
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full p-2 border rounded"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm">{errors.email}</p>
                )}

                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  className="w-full p-2 border rounded"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
                {errors.role && (
                  <p className="text-red-500 text-sm">{errors.role}</p>
                )}
              </div>
              <div className="flex justify-end gap-3 mt-5 flex-wrap">
                <button
                  onClick={closeModal}
                  className="px-4 py-2 bg-gray-300 rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-blue-600 text-white rounded cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
