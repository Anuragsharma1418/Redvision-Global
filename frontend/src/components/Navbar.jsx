import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "../store/userSlice";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isLoggedIn } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logoutUser());
    localStorage.clear();
    setIsOpen(false);

    navigate("/");
  };

  return (
    <nav className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-4 text-white flex justify-between items-center relative">
      <Link to="/" className="text-white">
        <h1 className="text-2xl font-bold">RedVision Global</h1>
      </Link>

      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="focus:outline-none"
        >
          <FaUserCircle size={28} className="cursor-pointer" />
        </button>

        {isOpen && (
          <div className="absolute right-0 z-50 mt-2 w-44 bg-white text-gray-700 rounded-lg shadow-lg py-2">
            {isLoggedIn ? (
              <>
                <p className="block px-4 py-2 font-semibold text-gray-900 border-b">
                  Hello! {user?.name || ""}
                </p>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block px-4 py-2 hover:bg-gray-100"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="block px-4 py-2 hover:bg-gray-100"
                  onClick={() => setIsOpen(false)}
                >
                  Signup
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
