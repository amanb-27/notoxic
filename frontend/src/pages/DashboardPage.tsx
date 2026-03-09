import { useEffect, useState } from "react";
import MenuDrawer from "../components/MenuDrawer";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Menu } from "lucide-react";
import {
  CACHE_DURATION,
  CREDITS_COUNT_CACHE_KEY,
  TOTAL_USAGES_CACHE_KEY,
} from "../utils/storageKeys";
import { API_URL } from "../config";
import toast from "react-hot-toast";

function DashboardPage() {
  const auth = useAuth();
  const navigate = useNavigate();

  const [credits, setCredits] = useState<number>(0);
  const [totalUsages, setTotalUsages] = useState<number>(0);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [logoutDialog, setLogoutDialog] = useState<boolean>(false);

  useEffect(() => {
    fetchCreditsCounts();
    fetchTotalUsages();
  }, []);

  const fetchCreditsCounts = async () => {
    try {
      const cached = localStorage.getItem(CREDITS_COUNT_CACHE_KEY);

      if (cached) {
        try {
          const { value, timestamp } = JSON.parse(cached);

          const isExpired = Date.now() - timestamp > CACHE_DURATION;

          if (!isExpired) {
            setCredits(value); // return cached data
            return;
          }
        } catch {
          // corrupted cache → ignore it
        }
      }

      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Authentication token is missing.");
        return;
      }

      const result = await fetch(`${API_URL}/users/credits-counts`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await result.json();

      // console.log(data);

      if (!result.ok) {
        throw new Error(data.message || "Failed to fetch credits.");
      }

      setCredits(data.credits);

      // store in cache
      localStorage.setItem(
        CREDITS_COUNT_CACHE_KEY,
        JSON.stringify({
          value: data.credits,
          timestamp: Date.now(),
        }),
      );
    } catch (error: any) {
      toast.error(
        error.message || "Error while fetching unread notifications.",
      );
      // setError(error.message || "Error while fetching credits.");
    }
  };

  const fetchTotalUsages = async () => {
    try {
      const cached = localStorage.getItem(TOTAL_USAGES_CACHE_KEY);

      if (cached) {
        try {
          const { value, timestamp } = JSON.parse(cached);

          const isExpired = Date.now() - timestamp > CACHE_DURATION;

          if (!isExpired) {
            setTotalUsages(value); // return cached data
            return;
          }
        } catch {
          // corrupted cache → ignore it
        }
      }

      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Authentication token is missing.");
        return;
      }

      const result = await fetch(`${API_URL}/keys/usage`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await result.json();

      // console.log(data);

      if (!result.ok) {
        throw new Error(data.message || "Failed to fetch credits.");
      }

      setTotalUsages(data.credits);

      // store in cache
      localStorage.setItem(
        TOTAL_USAGES_CACHE_KEY,
        JSON.stringify({
          value: data.credits,
          timestamp: Date.now(),
        }),
      );
    } catch (error: any) {
      toast.error(
        error.message || "Error while fetching unread notifications.",
      );
      // setError(error.message || "Error while fetching credits.");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    auth.setIsLoggedIn(false);
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ---------------- NAVBAR ---------------- */}
      <nav className="w-full bg-white shadow-sm px-4 sm:px-6 py-4 flex items-center justify-between">
        <h1 className="text-lg sm:text-xl font-semibold">NoToxic</h1>

        <button
          onClick={() => setMenuOpen(true)}
          className="p-2 rounded-lg hover:bg-gray-100 active:scale-95 transition focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <Menu size={22} className="text-gray-700" />
        </button>
      </nav>

      {/* ---------------- MAIN CONTENT ---------------- */}
      <div className="px-4 sm:px-6 py-6 max-w-6xl mx-auto space-y-6">
        {/* ---------------- API KEY BOX ---------------- */}
        <div className="bg-white rounded-2xl shadow-sm p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-semibold mb-1">
              Manage API Keys
            </h2>
            <p className="text-sm text-gray-600">
              Create and manage your API keys to start using text and image
              moderation.
            </p>
          </div>

          <button
            onClick={() => navigate("/api-keys")}
            className="w-full sm:w-auto px-5 py-2 bg-black text-white rounded-xl text-sm hover:opacity-90 transition"
          >
            Create API Key
          </button>
        </div>

        {/* ---------------- USAGE + CREDITS ---------------- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="text-sm text-gray-500">Total Usages</h3>
            <p className="text-2xl sm:text-3xl font-bold mt-2">
              {totalUsages ?? "12,450"}
            </p>
            <p className="text-sm text-gray-500 mt-1">Total API requests.</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="text-sm text-gray-500">Total Credits</h3>
            <p className="text-2xl sm:text-3xl font-bold mt-2">{credits}</p>

            <button
              onClick={() => navigate("/buy-credits")}
              className="mt-4 w-full sm:w-auto px-5 py-2 bg-black text-white rounded-xl text-sm hover:opacity-90 transition"
            >
              Buy More Credits
            </button>
          </div>
        </div>

        {/* ---------------- TEXT API CARD ---------------- */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 space-y-6 sm:space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                Text Moderation API
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Detect inappropriate or unsafe text using our REST API.
              </p>
            </div>

            <span className="self-start text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold tracking-wide">
              POST
            </span>
          </div>

          {/* Endpoint */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <code className="text-xs sm:text-sm font-mono text-gray-800 break-all">
              https://yourdomain.com/api/v1/moderate/text
            </code>

            <button
              onClick={() =>
                navigator.clipboard.writeText(
                  "https://yourdomain.com/api/v1/moderate/text",
                )
              }
              className="w-full sm:w-auto text-xs px-3 py-1.5 bg-black text-white rounded-lg hover:opacity-90 transition"
            >
              Copy
            </button>
          </div>

          {/* Curl Example */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
              <p className="text-sm font-medium text-gray-700">
                Example Request
              </p>

              <button
                onClick={() =>
                  navigator.clipboard
                    .writeText(`curl -X POST https://yourdomain.com/api/v1/moderate/text \\
-H "Authorization: Bearer YOUR_API_KEY" \\
-H "Content-Type: application/json" \\
-d '{
  "text": "Your message here"
}'`)
                }
                className="w-full sm:w-auto text-xs px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
              >
                Copy
              </button>
            </div>

            <div className="bg-gray-950 text-gray-100 rounded-xl p-4 sm:p-5 text-xs sm:text-sm font-mono border border-gray-800 overflow-x-auto">
              <pre className="whitespace-pre-wrap leading-relaxed">
                {`curl -X POST https://yourdomain.com/api/v1/moderate/text \\
-H "Authorization: Bearer YOUR_API_KEY" \\
-H "Content-Type: application/json" \\
-d '{
  "text": "Your message here"
}'`}
              </pre>
            </div>

            <p className="text-xs text-gray-500 mt-2">
              Replace <span className="font-mono">YOUR_API_KEY</span> with your
              actual API key.
            </p>
          </div>

          {/* Sample Response */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-3">
              Sample Response
            </p>

            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 sm:p-5 text-xs sm:text-sm font-mono overflow-x-auto">
              <pre className="whitespace-pre-wrap leading-relaxed text-gray-800">
                {`{
  "success": true,
  "flagged": false,
  "categories": {
    "hate": false,
    "violence": false,
    "sexual": false
  },
  "confidence": 0.12
}`}
              </pre>
            </div>
          </div>
        </div>

        {/* ---------------- IMAGE API CARD ---------------- */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 space-y-6 sm:space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                Image Moderation API
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Detect inappropriate or unsafe content in images using our REST
                API.
              </p>
            </div>

            <span className="self-start text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold tracking-wide">
              POST
            </span>
          </div>

          {/* Endpoint */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <code className="text-xs sm:text-sm font-mono text-gray-800 break-all">
              https://yourdomain.com/api/v1/moderate/image
            </code>

            <button
              onClick={() =>
                navigator.clipboard.writeText(
                  "https://yourdomain.com/api/v1/moderate/image",
                )
              }
              className="w-full sm:w-auto text-xs px-3 py-1.5 bg-black text-white rounded-lg hover:opacity-90 transition"
            >
              Copy
            </button>
          </div>

          {/* Curl Example */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
              <p className="text-sm font-medium text-gray-700">
                Example Request
              </p>

              <button
                onClick={() =>
                  navigator.clipboard
                    .writeText(`curl -X POST https://yourdomain.com/api/v1/moderate/image \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -F "image=@image.jpg"`)
                }
                className="w-full sm:w-auto text-xs px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
              >
                Copy
              </button>
            </div>

            <div className="bg-gray-950 text-gray-100 rounded-xl p-4 sm:p-5 text-xs sm:text-sm font-mono border border-gray-800 overflow-x-auto">
              <pre className="whitespace-pre-wrap leading-relaxed">
                {`curl -X POST https://yourdomain.com/api/v1/moderate/image \\
-H "Authorization: Bearer YOUR_API_KEY" \\
-F "image=@image.jpg"`}
              </pre>
            </div>

            <p className="text-xs text-gray-500 mt-2">
              Replace <span className="font-mono">YOUR_API_KEY</span> with your
              actual API key. The <span className="font-mono">-F</span> flag
              sends multipart form data.
            </p>
          </div>

          {/* Sample Response */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-3">
              Sample Response
            </p>

            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 sm:p-5 text-xs sm:text-sm font-mono overflow-x-auto">
              <pre className="whitespace-pre-wrap leading-relaxed text-gray-800">
                {`{
  "success": true,
  "flagged": false,
  "categories": {
    "nudity": false,
    "violence": false,
    "self_harm": false
  },
  "confidence": 0.08
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* DRAWERS & DIALOGS */}
      <MenuDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onLogoutClick={() => setLogoutDialog(true)}
      />

      <LogoutDialog
        showLogoutDialog={logoutDialog}
        onCancelClick={() => setLogoutDialog(false)}
        onLogoutClick={handleLogout}
      />
    </div>
  );
}

export default DashboardPage;

function LogoutDialog({
  showLogoutDialog,
  onCancelClick,
  onLogoutClick,
  isLoading = false,
}: {
  showLogoutDialog: boolean;
  onCancelClick: () => void;
  onLogoutClick: () => void;
  isLoading?: boolean;
}) {
  /* Close on ESC key */
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancelClick();
    };

    if (showLogoutDialog) {
      document.addEventListener("keydown", handleEsc);
    }

    return () => document.removeEventListener("keydown", handleEsc);
  }, [showLogoutDialog, onCancelClick]);

  if (!showLogoutDialog) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center
                 bg-black/40 backdrop-blur-sm animate-fadeIn"
      onClick={onCancelClick}
    >
      {/* Dialog Box */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[90%] max-w-sm rounded-2xl bg-white shadow-2xl
                   p-7 text-center animate-scaleIn"
      >
        {/* Icon */}
        <div
          className="mx-auto mb-4 flex h-14 w-14 items-center justify-center
                        rounded-full bg-red-100 text-red-600 text-2xl"
        >
          ⎋
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900">Confirm Logout</h3>

        {/* Message */}
        <p className="mt-2 text-sm text-gray-500 leading-relaxed">
          Are you sure you want to logout from your account?
        </p>

        {/* Buttons */}
        <div className="mt-6 flex gap-3">
          <button
            onClick={onCancelClick}
            disabled={isLoading}
            className="flex-1 rounded-lg border border-gray-300 py-2.5
                       text-sm font-medium text-gray-700
                       hover:bg-gray-100 transition
                       focus:outline-none focus:ring-2 focus:ring-gray-300
                       disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={onLogoutClick}
            disabled={isLoading}
            className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-medium text-white
                       hover:bg-red-700 transition
                       focus:outline-none focus:ring-2 focus:ring-red-400
                       disabled:opacity-50"
          >
            {isLoading ? "Logging out..." : "Logout"}
          </button>
        </div>
      </div>

      {/* Animations */}
      <style>
        {`
          .animate-fadeIn {
            animation: fadeIn .2s ease-out;
          }
          .animate-scaleIn {
            animation: scaleIn .2s ease-out;
          }
          @keyframes fadeIn {
            from { opacity:0 }
            to { opacity:1 }
          }
          @keyframes scaleIn {
            from { opacity:0; transform:scale(.95) }
            to { opacity:1; transform:scale(1) }
          }
        `}
      </style>
    </div>
  );
}

{
  /* <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h2 className="text-xl font-semibold">Text Moderation API</h2>
        <p className="text-sm text-gray-500 mt-1">
          Detect inappropriate or unsafe text using our REST API.
        </p>
      </div>
      <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium">
        POST
      </span>
    </div>

    Endpoint
    <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 flex items-center justify-between">
      <code className="text-sm font-mono text-gray-800">
        /api/v1/moderate/text
      </code>
      <button className="text-xs px-3 py-1 bg-black text-white rounded-lg hover:opacity-90">
        Copy
      </button>
    </div>

    Curl Example
    <div>
      <p className="text-sm font-medium text-gray-700 mb-2">
        Example Request
      </p>
      <div className="bg-gray-900 text-gray-100 rounded-xl p-5 text-sm font-mono overflow-x-auto">
        {`curl -X POST https://yourdomain.com/api/v1/moderate/text \\
          -H "Authorization: Bearer YOUR_API_KEY" \\
          -H "Content-Type: application/json" \\
          -d '{
            "text": "Your message here"
          }'`}
      </div>
    </div>

    Sample Response
    <div>
      <p className="text-sm font-medium text-gray-700 mb-2">
        Sample Response
      </p>
      <div className="bg-gray-100 rounded-xl p-5 text-sm font-mono overflow-x-auto">
        {`{
          "success": true,
          "flagged": false,
          "categories": {
            "hate": false,
            "violence": false,
            "sexual": false
          },
          "confidence": 0.12
        }`}
      </div>
    </div>
  </div> */
}

{
  /* <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
    <h2 className="text-lg font-semibold">Text Moderation API</h2>
    <p className="text-sm text-gray-600">
      Use the following endpoint to check inappropriate content in text.
    </p>

    <div className="bg-gray-100 rounded-xl p-4 text-sm font-mono">
      POST /api/v1/moderate/text
    </div>

    <div className="bg-gray-900 text-white rounded-xl p-4 text-sm font-mono overflow-x-auto">
      {`curl -X POST https://yourdomain.com/api/v1/moderate/text \\
      -H "Authorization: Bearer YOUR_API_KEY" \\
      -H "Content-Type: application/json" \\
      -d '{
        "text": "Your message here"
      }'`}
    </div>
  </div> */
}

{
  /* <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
  <h2 className="text-lg font-semibold">Image Moderation API</h2>
  <p className="text-sm text-gray-600">
    Use the following endpoint to detect inappropriate content in
    images.
  </p>

  <div className="bg-gray-100 rounded-xl p-4 text-sm font-mono">
    POST /api/v1/moderate/image
  </div>

  <div className="bg-gray-900 text-white rounded-xl p-4 text-sm font-mono overflow-x-auto">
    {`curl -X POST https://yourdomain.com/api/v1/moderate/image \\
    -H "Authorization: Bearer YOUR_API_KEY" \\
    -F "image=@image.jpg"`}
      </div>
  </div> */
}
