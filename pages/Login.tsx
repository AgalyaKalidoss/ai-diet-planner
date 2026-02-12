import React from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: 40 }}>
      <h1 className="text-2xl font-bold mb-4">Login Page</h1>
      <button 
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={() => navigate("/dashboard")}
      >
        Sign In
      </button>
    </div>
  );
}