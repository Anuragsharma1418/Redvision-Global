import React from "react";
import { Link } from "react-router-dom";
import { FaEdit, FaTrash, FaInfoCircle } from "react-icons/fa";

const Card = ({ data, handleDelete, handleEdit }) => {
  return (
    <div className="bg-white shadow-lg rounded-2xl p-6 flex flex-col justify-between hover:shadow-2xl transition-transform transform hover:-translate-y-1 duration-300">
      <h2 className="text-2xl font-bold mb-3 text-gray-800">{data.title}</h2>

      <p className="text-gray-700 mb-6 line-clamp-3">{data.body}</p>

      <div className="flex flex-wrap gap-3 mt-auto lg:flex-nowrap">
        <button
          onClick={() => handleEdit(data.id)}
          className="flex-1 cursor-pointer lg:flex-none flex items-center justify-center gap-1 bg-blue-500 hover:bg-blue-600 text-white px-2 py-2 rounded-lg transition"
        >
          <FaEdit /> Edit
        </button>

        <button
          onClick={() => handleDelete(data.id)}
          className="flex-1 cursor-pointer lg:flex-none flex items-center justify-center gap-1 bg-red-500 hover:bg-red-600 text-white px-2 py-2 rounded-lg transition"
        >
          <FaTrash /> Delete
        </button>

        <Link
          to={`/card/${data.id}`}
          className="flex-1 cursor-pointer lg:flex-none flex items-center justify-center gap-1 bg-green-500 hover:bg-green-600 text-white px-2 py-2 rounded-lg transition"
        >
          <FaInfoCircle /> Details
        </Link>
      </div>
    </div>
  );
};

export default Card;
