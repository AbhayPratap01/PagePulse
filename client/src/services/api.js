import axios from "axios";

const API = axios.create({
    baseURL: "https://pagepulse-backend-qfrv.onrender.com",
    headers: {
        "Content-Type": "application/json",
    },
});

export const auditWebsite = async (url) => {
    const response = await API.post("/audit", { url });
    return response.data;
};