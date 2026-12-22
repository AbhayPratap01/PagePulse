import axios from "axios";

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "https://pagepulse-backend-qfrv.onrender.com/api",
    headers: {
        "Content-Type": "application/json",
    },
});

export const auditWebsite = async (url) => {
    const response = await API.post("/audit", { url });
    return response.data;
};