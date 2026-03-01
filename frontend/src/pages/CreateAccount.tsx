import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../config";
import { useAuth } from "../context/AuthContext";

export default function CreateAccount() {
  const navigate = useNavigate();
  const [email, setEmail] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const auth = useAuth();

  useEffect(() => {
    if (auth.isLoggedIn) {
      navigate("/home", { replace: true });
    }
  }, [auth.isLoggedIn]);

  const handleNext = async () => {
    if (loading) return;

    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail) {
      return setError("Email is required");
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return setError("Enter a valid email address");
    }

    setError("");
    setLoading(true);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout

    try {
      const response = await fetch(`${API_URL}/users/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
        signal: controller.signal,
      });

      let data: any = null;

      try {
        data = await response.json();
      } catch {
        throw new Error("Invalid server response");
      }

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Verification failed");
      }

      sessionStorage.setItem("sessionId", data.sessionId);

      navigate("/verify-email", {
        state: { expiresAt: data.expiresAt },
      });

      setEmail("");
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("Request timed out. Please try again.");
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unexpected error occurred");
      }
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  /*
  const handleNext = async () => {
    if (!email) return setError("Email is required");
    // validate email formate

    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/users/verify-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      if (!data.success) {
        throw new Error(data.message || "Something went wrong.");
      }

      setEmail("");
      
      const navigateWith = {
        expiresAt: data.expiresAt,
      };

      sessionStorage.setItem("sessionId", data.sessionId);

      navigate("/verify-email", { state: navigateWith });
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };
  */

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-indigo-50 to-purple-50 px-4">
        <div className="w-full max-w-md bg-white shadow-xl rounded-2xl p-8">
          {/* HEADING */}
          <h1 className="text-2xl font-bold text-center mb-6">
            Create an Account
          </h1>

          <div className="mb-3">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Enter you email
            </label>
            <input
              type="text"
              name="username"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setEmail(e.target.value)
              }
              className="
                w-full px-4 py-3 
                rounded-xl 
                border border-gray-300 
                text-sm 
                bg-gray-50 
                focus:outline-none 
                focus:ring-2 focus:ring-pink-500
              "
            />
          </div>

          {/* LABEL */}
          {/* <label className="block text-sm font-semibold text-gray-700 mb-1">
            Enter your email
          </label> */}

          {/* INPUT */}
          {/* <input
            type="email"
            placeholder="example@email.com"
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setEmail(e.target.value)
            }
            className="w-full border rounded-xl px-4 py-3 mb-3 focus:ring-2 focus:ring-purple-500 outline-none"
          /> */}

          {/* ERROR */}
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

          {/* BUTTON */}
          <button
            onClick={handleNext}
            disabled={loading}
            className="w-full py-3 rounded-xl text-white font-semibold bg-linear-to-r from-purple-600 to-pink-600 disabled:opacity-60"
          >
            {loading ? "Please wait..." : "Next"}
          </button>

          {/* LOGIN LINK */}
          <p className="text-center text-sm text-gray-600 mt-6">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-purple-600 font-semibold hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
      {/* <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
        <div className="w-full max-w-md bg-white shadow-lg rounded-xl p-6">
          <h2 className="text-2xl font-bold text-center mb-6">
            Create an account
          </h2>

          <input
            type="email"
            placeholder="Enter your email"
            className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

          <button
            onClick={handleNext}
            disabled={loading}
            className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition"
          >
            {loading ? "Please wait..." : "Next"}
          </button>

          Login Link
          <p className="text-sm text-center text-gray-600 mt-6">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-pink-600 font-semibold hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div> */}
    </>
  );
}
