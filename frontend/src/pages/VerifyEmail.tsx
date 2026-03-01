import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { API_URL } from "../config";
import toast from "react-hot-toast";
// import { useAuth } from "../context/AuthContext";
import { Mail } from "lucide-react";

type LocationState = {
  expiresAt?: string | number | null;
};

export default function VerifyEmail() {
  // const auth = useAuth();
  const location = useLocation();
  const state = location.state as LocationState | null;

  const navigate = useNavigate();

  // expiresAt can be string | number | null
  const [expiresAt, setExpiresAt] = useState<string | number | null>(
    state?.expiresAt ?? null,
  );

  const [otp, setOtp] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const sessionId = sessionStorage.getItem("sessionId");

  useEffect(() => {
    if (!sessionId) navigate("/create-an-account");
  }, []);

  // TIMER EFFECT
  useEffect(() => {
    if (!expiresAt) return;

    const interval = setInterval(() => {
      const expireTime =
        typeof expiresAt === "number"
          ? expiresAt
          : new Date(expiresAt).getTime();

      if (isNaN(expireTime)) {
        setTimeLeft(0);
        return;
      }

      const diff = Math.floor((expireTime - Date.now()) / 1000);
      setTimeLeft(diff > 0 ? diff : 0);
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt]);

  // FORMAT TIMER
  const formatTime = (sec: number): string => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  // VERIFY OTP
  const handleVerify = async (): Promise<void> => {
    if (loading) return;

    const cleanOtp = otp.replace(/\s+/g, "");

    if (!cleanOtp) {
      setError("Enter OTP");
      return;
    }

    if (!/^\d{6}$/.test(cleanOtp)) {
      setError("OTP must be 6 digits");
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
      const response = await fetch(`${API_URL}/users/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          otp: cleanOtp,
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
        throw new Error(data?.message || "Verification failed");
      }

      sessionStorage.setItem("finishSetupSessionId", sessionId);
      sessionStorage.removeItem("sessionId");
      navigate("/complete-account");
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("Request timed out. Try again.");
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Invalid OTP");
      }
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  /*
  const handleVerify = async (): Promise<void> => {
    if (loading) return;

    if (!otp.trim()) {
      setError("Enter OTP");
      return;
    }

    if (!sessionId) {
      setError("Session expired. Please restart verification.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/users/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          otp: otp,
          sessionId: sessionId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Verification failed");
      }

      navigate("/complete-account");
    } catch (err: any) {
      setError(err?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };
  */

  // RESEND OTP
  const handleResend = async (): Promise<void> => {
    if (timeLeft > 0 || loading) return;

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

  /*
  const handleResend = async (): Promise<void> => {
    if (timeLeft > 0) return;

    try {
      setError("");

      const response = await fetch(`${API_URL}/users/resend-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId: sessionId,
        }),
      });

      const data= await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      if (!data.success) {
        throw new Error(data.message || "Something went wrong.");
      }

      toast.success(data.message);
      setExpiresAt(data.expiresAt);
    } catch {
      setError("Failed to resend OTP");
    }
  };
  */

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-purple-50 via-white to-pink-50 px-4">
        <div className="w-full max-w-md backdrop-blur-lg bg-white/80 border border-white/40 shadow-2xl rounded-3xl p-8">
          {/* TITLE */}
          <h1 className="flex items-center justify-center gap-2 text-3xl font-bold text-gray-800">
            <Mail className="w-7 h-7 text-purple-600" />
            Verify Your Email
          </h1>

          {/* SUBTEXT */}
          <p className="text-center text-gray-500 mt-2 text-sm">
            We sent a verification code to your email. Enter it below to
            continue.
          </p>

          {/* OTP INPUT */}
          <div className="mt-8">
            <input
              value={otp}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setOtp(e.target.value)
              }
              maxLength={6}
              className="
                w-full
                rounded-2xl
                border border-gray-200
                bg-white
                px-4 py-4
                text-center
                text-2xl
                tracking-[0.6em]
                font-semibold
                focus:ring-2 focus:ring-purple-500
                focus:outline-none
                transition
              "
              placeholder="••••••"
            />
          </div>

          {/* ERROR */}
          {error && (
            <p className="text-red-500 text-sm text-center mt-3 animate-pulse">
              {error}
            </p>
          )}

          {/* VERIFY BUTTON */}
          <button
            onClick={handleVerify}
            disabled={loading}
            className="
              w-full
              mt-8
              py-3
              rounded-2xl
              text-white
              font-semibold
              text-lg
              bg-linear-to-r from-purple-600 to-pink-500
              hover:opacity-95
              active:scale-95
              transition
              shadow-lg
              disabled:opacity-50
            "
          >
            {loading ? "Verifying..." : "Verify Code"}
          </button>

          {/* RESEND */}
          <div className="text-center mt-6 text-sm">
            {timeLeft > 0 ? (
              <span className="text-gray-500">
                Resend available in{" "}
                <span className="font-semibold text-gray-700">
                  {formatTime(timeLeft)}
                </span>
              </span>
            ) : (
              <button
                onClick={handleResend}
                className="font-semibold text-purple-600 hover:text-purple-700 transition"
              >
                Resend OTP
              </button>
            )}
          </div>
        </div>
      </div>

      {/* <div className="min-h-screen flex items-center justify-center from-blue-50 to-purple-50 px-4">
        <div className="w-full max-w-md bg-white shadow-xl rounded-2xl p-8">
          <h1 className="text-2xl font-bold text-center mb-6">Verify Email</h1>

          <input
            value={otp}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setOtp(e.target.value)
            }
            className="w-full border rounded-xl px-4 py-3 text-center text-lg tracking-widest focus:ring-2 focus:ring-purple-500 outline-none"
            placeholder="Enter OTP"
          />

          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

          <button
            onClick={handleVerify}
            disabled={loading}
            className="w-full mt-6 py-3 rounded-xl text-white font-semibold bg-black disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify Now"}
          </button>

          <div className="text-center mt-4 text-sm">
            {timeLeft > 0 ? (
              <span className="text-gray-500">
                Resend OTP in {formatTime(timeLeft)}
              </span>
            ) : (
              <button
                onClick={handleResend}
                className="text-purple-600 font-semibold"
              >
                Resend OTP
              </button>
            )}
          </div>
        </div>
      </div> */}
    </>
  );
}
