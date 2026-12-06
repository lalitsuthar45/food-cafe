import { useEffect, useState } from "react";
import { User, Mail, LogOut, Edit, Save, X, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "./Toast";
import { useAuth } from "./AuthContext";
import { getAuthHeaders } from "./authStorage";
import { API_BASE_URL } from "../config";

function Profile() {
  const navigate = useNavigate();
  const toast = useToast();
  const { currentUser, updateCurrentUser, logout } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentUser?.name || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || "");
      setEmail(currentUser.email || "");
    }
  }, [currentUser]);

  const handleLogout = () => {
    logout({ redirectTo: "/" });
  };

  const handleUpdateProfile = async () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail) {
      toast.warning("Please fill all fields");
      return;
    }

    if (!currentUser?.email) {
      toast.error("Session expired. Please log in again.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          old_email: currentUser.email,
          name: cleanName,
          email: cleanEmail,
        }),
      });

      if (response.status === 401) {
        toast.warning("Session expired. Please log in again.");
        logout({ redirectTo: "/login", showNotice: false });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.detail || "Profile update failed");
        return;
      }

      updateCurrentUser(data.user, data.access_token);
      toast.success(data.message || "Profile updated successfully");
      setIsEditing(false);
    } catch {
      toast.error("Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 pt-28 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl p-8">
        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-orange-600 text-white flex items-center justify-center mb-4">
            <User size={48} />
          </div>

          {!isEditing ? (
            <>
              <h1 className="text-3xl font-bold text-gray-800">
                {currentUser?.name || "User"}
              </h1>

              <p className="flex items-center gap-2 text-gray-600 mt-2">
                <Mail size={18} />
                {currentUser?.email || "No email found"}
              </p>
            </>
          ) : (
            <div className="w-full max-w-md mt-4">
              <input
                type="text"
                value={name}
                placeholder="Enter name"
                onChange={(e) => setName(e.target.value)}
                className="w-full border p-3 rounded-xl mb-4 outline-none focus:ring-2 focus:ring-orange-500"
              />

              <input
                type="email"
                value={email}
                placeholder="Enter email"
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border p-3 rounded-xl mb-4 outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          )}
        </div>

        <div className="mt-8 grid md:grid-cols-2 gap-4">
          <div
            onClick={() => navigate("/my-orders")}
            className="bg-orange-50 p-5 rounded-2xl cursor-pointer hover:bg-orange-100 transition border border-orange-100"
          >
            <div className="flex items-center gap-3">
              <ShoppingBag className="text-orange-600" size={28} />
              <div>
                <h3 className="font-bold text-orange-700">My Orders</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Your food order history
                </p>
              </div>
            </div>
          </div>

          <div className="bg-orange-50 p-5 rounded-2xl border border-orange-100">
            <h3 className="font-bold text-orange-700">Account</h3>
            <p className="text-sm text-gray-600 mt-1">
              Manage your profile details
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col md:flex-row gap-4">
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="w-full bg-orange-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-orange-700"
            >
              <Edit size={20} />
              Edit Profile
            </button>
          ) : (
            <>
              <button
                onClick={handleUpdateProfile}
                disabled={loading}
                className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-green-700 disabled:opacity-60"
              >
                <Save size={20} />
                {loading ? "Saving..." : "Save Changes"}
              </button>

              <button
                onClick={() => {
                  setIsEditing(false);
                  setName(currentUser?.name || "");
                  setEmail(currentUser?.email || "");
                }}
                className="w-full bg-gray-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-gray-700"
              >
                <X size={20} />
                Cancel
              </button>
            </>
          )}

          <button
            onClick={handleLogout}
            className="w-full bg-red-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-red-700"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;