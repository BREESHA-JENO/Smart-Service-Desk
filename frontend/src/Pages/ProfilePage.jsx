import { useState, useEffect } from "react";
import Navbar from "../Elements/Navbar"; // Reusing navbar for consistency
import { getProfile, updateProfile } from "../api/profileApi";
import { FaUserCircle, FaCamera } from "react-icons/fa";

export default function ProfilePage() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const res = await getProfile();
            setProfile(res.data);
        } catch (err) {
            console.error("Failed to load profile", err);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("profile_picture", file);

        setUploading(true);
        try {
            const res = await updateProfile(formData);
            setProfile(prev => ({ ...prev, profile_picture: res.data.profile_picture }));
            alert("Profile picture updated!");
        } catch (err) {
            console.error("Failed to update profile pic", err);
            alert("Failed to update profile picture.");
        } finally {
            setUploading(false);
        }
    };

    if (loading) return <div>Loading Profile...</div>;

    const roleName = (r) => {
        if (r === 1) return "Admin";
        if (r === 3) return "Agent";
        return "User";
    };

    return (
        <div>
            <Navbar role={profile?.role} />
            <div style={{
                maxWidth: "600px",
                margin: "40px auto",
                padding: "30px",
                background: "white",
                borderRadius: "12px",
                boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                textAlign: "center"
            }}>
                <h2 style={{ marginBottom: "20px", color: "#333" }}>My Profile</h2>

                <div style={{ position: "relative", width: "120px", height: "120px", margin: "0 auto 20px" }}>
                    {profile?.profile_picture ? (
                        <img
                            src={`http://localhost:8000${profile.profile_picture}`}
                            alt="Profile"
                            style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
                        />
                    ) : (
                        <FaUserCircle size={120} color="#ccc" />
                    )}

                    <label
                        htmlFor="pic-upload"
                        style={{
                            position: "absolute",
                            bottom: "0",
                            right: "0",
                            background: "#007bff",
                            color: "white",
                            borderRadius: "50%",
                            width: "36px",
                            height: "36px",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            cursor: "pointer",
                            boxShadow: "0 2px 5px rgba(0,0,0,0.2)"
                        }}
                    >
                        <FaCamera size={16} />
                    </label>
                    <input
                        id="pic-upload"
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={handleFileChange}
                        disabled={uploading}
                    />
                </div>

                <div style={{ textAlign: "left", marginTop: "30px" }}>
                    <div style={fieldStyle}>
                        <strong>Username:</strong> <span>{profile?.username}</span>
                    </div>
                    <div style={fieldStyle}>
                        <strong>Email:</strong> <span>{profile?.email || "Not set"}</span>
                    </div>
                    <div style={fieldStyle}>
                        <strong>Role:</strong> <span>{roleName(profile?.role)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

const fieldStyle = {
    padding: "15px",
    borderBottom: "1px solid #eee",
    display: "flex",
    justifyContent: "space-between",
    fontSize: "1.1rem"
};
