import { useState } from "react";
import { normalizeUrl } from "../utils/normalizeUrl";

function UrlForm({ onAudit, loading }) {
  const [url, setUrl] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const address = normalizeUrl(url);
    setUrl(address);
    onAudit(address);
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="url" className="mb-2 block text-sm font-semibold">
        Page address
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        {/* type="text" lets people type "example.com" without a protocol. */}
        <input
          id="url"
          type="text"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck="false"
          required
          placeholder="example.com"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-stone-400 bg-white px-4 py-3 text-lg placeholder:text-stone-500 focus:outline-2 focus:outline-offset-1 focus:outline-teal-700"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-teal-700 px-6 py-3 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Checking..." : "Check page"}
        </button>
      </div>
    </form>
  );
}

export default UrlForm;
