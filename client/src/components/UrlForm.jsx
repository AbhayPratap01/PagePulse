import { useState } from "react";

function UrlForm({ onAudit }) {
    const [url, setUrl] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!url.trim()) {
            alert("Please enter a URL");
            return;
        }

        onAudit(url);
    };

    return (
  <form
    onSubmit={handleSubmit}
    className="flex flex-col md:flex-row gap-4 justify-center"
  >
    <input
      type="text"
      placeholder="https://example.com"
      value={url}
      onChange={(e) => setUrl(e.target.value)}
      className="flex-1 rounded-xl border border-gray-300 px-5 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
    />

    <button
      type="submit"
      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition"
    >
      Audit Website
    </button>
  </form>
);
}

export default UrlForm;