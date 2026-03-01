import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config";
import toast from "react-hot-toast";

export default function CompleteAccount() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    password: "",
    gender: "",
    agree: false,
  });

  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  // const sessionId = sessionStorage.getItem("sessionId");
  const sessionId = sessionStorage.getItem("finishSetupSessionId");

  useEffect(() => {
    if (!sessionId) navigate("/create-an-account");
  }, []);

  const handleSubmit = async (): Promise<void> => {
    if (loading) return;

    if (!form.name || !form.password || !form.gender) {
      return setError("All fields required");
    }

    if (!form.agree) {
      return setError("You must accept terms");
    }

    if (!sessionId) {
      return setError("Session expired. Please restart verification.");
    }

    if (form.password.length < 8) {
      return setError("Password must be at least 8 characters");
    }

    setLoading(true);
    setError("");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(`${API_URL}/users/complete-registration`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          password: form.password.trim(),
          gender: form.gender,
          sessionId,
        }),
        signal: controller.signal,
      });

      let data: any;

      try {
        data = await response.json();
      } catch {
        throw new Error("Invalid server response");
      }

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Registration failed");
      }

      toast.success(data.message || "Account created successfully.");
      sessionStorage.removeItem("finishSetupSessionId");
      navigate("/login");
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("Request timed out. Try again.");
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  /*
  const handleSubmit = async () => {
    if (!form.name || !form.password || !form.gender)
      return setError("All fields required");

    if (!form.agree) return setError("You must accept terms");

    console.log(form);

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/users/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          password: form.password,
          gender: form.gender,
          sessionId: sessionId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      if (!data.success) {
        throw new Error(data.message || "Something went wrong.");
      }

      navigate("/complete-account");
    } catch (err: any) {
      setError(err?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };
  */

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-pink-50 via-white to-purple-50 px-4">
        <div className="w-full max-w-md bg-white/80 backdrop-blur border border-white/40 shadow-2xl rounded-3xl p-8">
          {/* TITLE */}
          <h2 className="text-3xl font-bold text-center bg-linear-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
            Complete Your Account ✨
          </h2>

          <p className="text-center text-gray-500 text-sm mt-2">
            Just one last step before your secret confessions begin 💌
          </p>

          {/* NAME */}
          <input
            placeholder="Full Name"
            className="mt-8 w-full border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none transition"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          {/* PASSWORD */}
          <input
            type="password"
            placeholder="Password"
            className="mt-4 w-full border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none transition"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          {/* GENDER SELECT */}
          <div className="mt-5">
            <p className="text-sm font-medium text-gray-700 mb-2">
              Select Gender
            </p>

            <div className="grid grid-cols-2 gap-3">
              {["male", "female"].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setForm({ ...form, gender: g })}
                  className={`
              py-3 rounded-xl border text-sm font-medium transition
              ${
                form.gender === g
                  ? "bg-linear-to-r from-pink-500 to-purple-500 text-white border-transparent shadow"
                  : "border-gray-200 hover:border-pink-400 text-gray-700"
              }
            `}
                >
                  {g.charAt(0).toUpperCase() + g.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* TERMS */}
          <label className="flex items-center gap-3 mt-6 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.agree}
              onChange={(e) => setForm({ ...form, agree: e.target.checked })}
              className="w-4 h-4 accent-pink-600"
            />
            <span className="text-gray-600">
              I agree to{" "}
              <span className="font-medium text-pink-600">
                Terms & Conditions
              </span>
            </span>
          </label>

          {/* ERROR */}
          {error && (
            <p className="text-red-500 text-sm mt-3 text-center animate-pulse">
              {error}
            </p>
          )}

          {/* SUBMIT */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="
              w-full mt-7 py-3 rounded-xl text-white font-semibold text-lg
              bg-linear-to-r from-pink-600 to-purple-600
              hover:opacity-95 active:scale-95
              transition shadow-lg disabled:opacity-50
            "
          >
            {loading ? "Creating account..." : "Finish Setup"}
          </button>
        </div>
      </div>

      {/* <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
        <div className="w-full max-w-md bg-white shadow rounded-xl p-6">
          <h2 className="text-2xl font-bold text-center mb-6">
            Complete Account
          </h2>

          <input
            placeholder="Full Name"
            className="w-full border px-4 py-3 rounded-lg mb-4"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full border px-4 py-3 rounded-lg mb-4"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <select
            className="w-full border px-4 py-3 rounded-lg mb-4"
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
          >
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>

          <label className="flex items-center gap-2 mb-4 text-sm">
            <input
              type="checkbox"
              checked={form.agree}
              onChange={(e) => setForm({ ...form, agree: e.target.checked })}
            />
            I agree to Terms & Conditions
          </label>

          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg"
          >
            {loading ? "creating..." : "Finish account"}
          </button>
        </div>
      </div> */}
    </>
  );
}
