import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { API_URL } from "../config";

interface ApiKey {
  _id: string;
  name: string;
  prefix: string;
  isActive: boolean;
  usageCount: number;
  createdAt: string;
}

function ApiKeysPage() {
  const navigate = useNavigate();

  const [keyName, setKeyName] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [generatedKey, setGeneratedKey] = useState("");
  const [isCreating, setIsCreating] = useState<boolean>(false);

  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);

  useEffect(() => {
    fetchApiKeys();
  }, []);

  /* ---------------- CREATE KEY ---------------- */
  const handleCreateKey = async () => {
    if (isCreating) return;
    if (!keyName.trim()) return;

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Authentication token is missing.");
      return;
    }

    try {
      setIsCreating(true);

      const res = await fetch(`${API_URL}/keys`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: keyName.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setGeneratedKey(data.apiKey);
      toast.success("API key created successfully ✅");
      setKeyName("");
      setShowDialog(true);
    } catch (error: any) {
      toast.error(error.message || "Error while creating api key.");
    } finally {
      setIsCreating(false);
    }
  };

  const fetchApiKeys = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Authentication token is missing.");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/keys`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setApiKeys(data.apiKeys);
    } catch (error: any) {
      toast.error(error.message || "Error while creating api key.");
    }
  };

  /* ---------------- TOGGLE ACTIVE ---------------- */
  const toggleStatus = async (id: string) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Authentication token is missing.");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/keys/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setApiKeys((prev) =>
        prev.map((key) =>
          key._id === id ? { ...key, isActive: !key.isActive } : key,
        ),
      );
    } catch (error: any) {
      toast.error(error.message || "Error while creating api key.");
    }
  };

  const copyApiKey = () => {
    navigator.clipboard.writeText(generatedKey);
    toast.success("Copied");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ---------------- NAVBAR ---------------- */}
      <div className="bg-white shadow-sm px-4 sm:px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg hover:bg-gray-100 transition"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg sm:text-xl font-semibold">API Keys</h1>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* ---------------- CREATE KEY BOX ---------------- */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold">Create New API Key</h2>

          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder="Enter key name (e.g. Production Key)"
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
              className="flex-1 border border-gray-300 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-gray-50"
            />

            <button
              onClick={handleCreateKey}
              disabled={isCreating}
              className="w-full sm:w-auto px-6 py-2 bg-black text-white rounded-xl text-sm hover:opacity-90 transition"
            >
              Create Now
            </button>
          </div>
        </div>

        {/* ---------------- LIST OF KEYS ---------------- */}
        <div className="space-y-4">
          {apiKeys.length === 0 ? (
            /* ---------------- EMPTY STATE ---------------- */
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-10 text-center">
              <div className="flex flex-col items-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 7h4m0 0v4m0-4l-7 7-4-4-6 6"
                    />
                  </svg>
                </div>

                <h3 className="text-lg font-semibold text-gray-900">
                  No API Keys Created Yet
                </h3>

                <p className="text-sm text-gray-500 max-w-sm">
                  You haven’t created any API keys yet. Create your first key to
                  start making authenticated requests to the API.
                </p>
              </div>
            </div>
          ) : (
            /* ---------------- LIST OF KEYS ---------------- */
            apiKeys.map((key) => (
              <div
                key={key._id}
                className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div>
                  <h3 className="font-semibold text-gray-900">{key.name}</h3>

                  <p className="text-sm text-gray-500 mt-1">
                    Total Usages:{" "}
                    <span className="font-medium text-gray-800">
                      {key.usageCount.toLocaleString()}
                    </span>
                  </p>

                  <span
                    className={`inline-block mt-2 text-xs px-3 py-1 rounded-full font-medium ${
                      key.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {key.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <button
                  onClick={() => toggleStatus(key._id)}
                  className={`w-full sm:w-auto px-5 py-2 rounded-xl text-sm transition ${
                    key.isActive
                      ? "bg-red-500 text-white hover:bg-red-600"
                      : "bg-black text-white hover:opacity-90"
                  }`}
                >
                  {key.isActive ? "Deactivate" : "Activate"}
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ---------------- API KEY DIALOG ---------------- */}
      {showDialog && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-lg max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-semibold">Your API Key</h3>

            <div className="bg-gray-100 rounded-xl p-4 font-mono text-sm break-all">
              {generatedKey}
            </div>

            <p className="text-sm text-red-600">
              ⚠ Copy this API key now. You will not be able to see it again.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={copyApiKey}
                className="flex-1 px-4 py-2 bg-black text-white rounded-xl text-sm hover:opacity-90 transition"
              >
                Copy Key
              </button>

              <button
                onClick={() => setShowDialog(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-xl text-sm hover:bg-gray-50 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ApiKeysPage;
