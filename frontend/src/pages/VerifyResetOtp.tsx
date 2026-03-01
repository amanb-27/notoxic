import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { API_URL } from "../config";
import toast from "react-hot-toast";

type LocationState = {
  email?: string;
  password?: string;
  expiresAt?: number | string;
};

export default function VerifyResetOtp() {
  const auth = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (auth.isLoggedIn) {
      navigate("/home", { replace: true });
    }
  }, [auth.isLoggedIn]);

  const location = useLocation();
  const state = location.state as LocationState | null;

  const [email] = useState<string>(state?.email ?? "");
  const [password] = useState<string>(state?.password ?? "");
  const [expiresAt, setExpiresAt] = useState<number | string | null>(
    state?.expiresAt ?? null,
  );
  const [otp, setOtp] = useState<string>("");
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const sessionId = sessionStorage.getItem("resetPasswordSessionId");

  useEffect(() => {
    if (!sessionId) navigate("/reset-password");
    // console.log(state);
  }, []);

  /* TIMER */
  useEffect(() => {
    if (!expiresAt) return;

    const timer = setInterval(() => {
      const expiry =
        typeof expiresAt === "number"
          ? expiresAt
          : new Date(expiresAt).getTime();

      if (isNaN(expiry)) {
        setTimeLeft(0);
        return;
      }

      const diff = Math.floor((expiry - Date.now()) / 1000);
      setTimeLeft(diff > 0 ? diff : 0);
    }, 1000);

    return () => clearInterval(timer);
  }, [expiresAt]);

  /* FORMAT TIMER */
  const format = (s: number) =>
    `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  /* VERIFY OTP */
  const handleVerify = async (): Promise<void> => {
    if (loading) return;

    if (!otp.trim()) return setError("Please enter OTP");

    if (!email || !password) {
      setError("Something is missing.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (!sessionId) {
      setError("Session expired. Please restart verification.");
      return;
    }

    setLoading(true);
    setError("");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      // 🔹 API CALL HERE
      const response = await fetch(`${API_URL}/users/verify-reset-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password: password.trim(),
          sessionId: sessionId,
          otp: otp.trim()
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

      sessionStorage.removeItem("resetPasswordSessionId");

      toast.success(data.message || "Password reset successfully.");
      navigate("/login");

      // API call here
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

  /* RESEND OTP */
  const resendOtp = async (): Promise<void> => {
    if (timeLeft > 0) return;

    if (!sessionId) {
      setError("Session expired. Please restart verification.");
      return;
    }

    setLoading(true);
    setError("");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(`${API_URL}/users/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
        signal: controller.signal,
      });

      let data: any;

      try {
        data = await response.json();
      } catch {
        throw new Error("Invalid server response");
      }

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Failed to resend OTP");
      }

      toast.success(data.message || "OTP resent successfully");
      setExpiresAt(data.expiresAt);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("Request timed out. Please try again.");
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-purple-50 to-indigo-50 px-4">
      <div className="w-full max-w-md bg-white shadow-xl rounded-2xl p-8">
        {/* HEADING */}
        <h1 className="text-2xl font-bold text-center mb-2">Verify OTP</h1>

        <p className="text-center text-gray-500 mb-6">
          We’ve sent a verification code to <br />
          <span className="font-semibold text-gray-700">
            {email || "your email"}
          </span>{" "}
          to confirm your password reset request.
        </p>

        {/* OTP INPUT */}
        <input
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="Enter OTP"
          className="w-full border rounded-xl px-4 py-3 text-center tracking-widest text-lg focus:ring-2 focus:ring-purple-500 outline-none"
        />

        {/* ERROR */}
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

        {/* VERIFY BUTTON */}
        <button
          onClick={handleVerify}
          disabled={loading}
          className="w-full mt-6 py-3 rounded-xl text-white font-semibold bg-linear-to-r from-purple-600 to-pink-600 disabled:opacity-60"
        >
          {loading ? "Verifying..." : "Verify OTP"}
        </button>

        {/* RESEND */}
        <div className="text-center mt-4 text-sm">
          {timeLeft > 0 ? (
            <span className="text-gray-500">
              Resend OTP in {format(timeLeft)}
            </span>
          ) : (
            <button
              onClick={resendOtp}
              className="text-purple-600 font-semibold"
            >
              Resend OTP
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
