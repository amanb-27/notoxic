import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Navbar from "../components/Navbar";
import { API_URL } from "../config";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import PasswordInput from "../components/PasswordInput";

export default function ChangePassword() {
  const auth = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    oldPassword: "",
    newPassword: "",
  });

  const [showOld, setShowOld] = useState(false);
  // const [showNew, setShowNew] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    setSuccess("");
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (loading) return;

    if (!form.oldPassword || !form.newPassword)
      return setError("Both fields are required");

    if (form.newPassword.length < 8)
      return setError("New password must be at least 8 characters");

    const token = localStorage.getItem("token");
    if (!token) {
      return setError("User not authenticated.");
    }

    try {
      setLoading(true);

      // 🔁 replace with your API
      const res = await fetch(`${API_URL}/users/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setSuccess("Password updated successfully ✅");
      setForm({ oldPassword: "", newPassword: "" });

      toast.success("Password changed successfully!");

      // Optional: re-login requirement
      localStorage.clear();
      auth.setIsLoggedIn(false);
      navigate("/login", { replace: true });
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* NAVBAR */}
      <Navbar title="Change Password" />

      {/* CONTENT */}
      <div className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white shadow-sm rounded-2xl p-6 space-y-5">
          {/* OLD PASSWORD */}
          <label className="text-sm font-medium text-gray-700">
            Old Password
          </label>
          <div className="relative">
            <input
              type={showOld ? "text" : "password"}
              name="oldPassword"
              value={form.oldPassword}
              onChange={handleChange}
              className="mt-1 w-full border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
              placeholder="Enter old password"
            />

            <button
              type="button"
              onClick={() => setShowOld(!showOld)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
            >
              {showOld ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* NEW PASSWORD */}
          <PasswordInput
            label="New Password"
            placeholder="Enter new password"
            value={form.newPassword}
            onChange={handleChange}
            name="newPassword"
          />
          {/* <label className="text-sm font-medium text-gray-700">
            New Password
          </label>
          <div className="relative">
            <input
              type={showNew ? "text" : "password"}
              name="newPassword"
              value={form.newPassword}
              onChange={handleChange}
              className="mt-1 w-full border border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none"
              placeholder="Enter new password"
            />

            <button
              type="button"
              onClick={() => setShowNew(!showNew)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
            >
              {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div> */}

          {/* ERROR */}
          {error && (
            <p className="text-red-500 text-sm font-medium text-center">
              {error}
            </p>
          )}

          {/* SUCCESS */}
          {success && (
            <p className="text-green-600 text-sm font-medium text-center">
              {success}
            </p>
          )}

          {/* BUTTON */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="
              w-full py-3 rounded-xl
              bg-linear-to-r from-pink-500 to-rose-500
              text-white font-semibold
              hover:opacity-90
              active:scale-95
              transition
              disabled:opacity-60
            "
          >
            {loading ? "Updating..." : "Change Password"}
          </button>
        </div>
      </div>
    </div>
  );
}
