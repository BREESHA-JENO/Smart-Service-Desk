import api from "./authApi";

export const getProfile = () => api.get("profile/");
export const updateProfile = (formData) => api.patch("profile/", formData, {
    headers: { "Content-Type": "multipart/form-data" }
});
