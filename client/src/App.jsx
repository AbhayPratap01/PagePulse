import { useState } from "react";
import AuditReport from "./components/AuditReport";
import Loader from "./components/Loader";
import UrlForm from "./components/UrlForm";
import { auditWebsite } from "./services/api";

function App() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAudit = async (url) => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      setResult(await auditWebsite(url));
    } catch (auditError) {
      setError(auditError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:py-16">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">PagePulse</h1>
        <p className="mb-8 mt-3 text-lg text-stone-600">
          Check any web page for common SEO and accessibility problems, and see how to fix them.
        </p>

        <UrlForm onAudit={handleAudit} loading={loading} />

        <div className="mt-8" aria-live="polite">
          {loading && <Loader />}
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-800"
            >
              {error}
            </p>
          )}
          {result && <AuditReport result={result} />}
        </div>
      </main>

      <footer className="px-5 py-6 text-center text-sm text-stone-600">
        Built by Abhay Pratap Singh ·{" "}
        <a
          href="https://github.com/AbhayPratap01/PagePulse"
          className="underline hover:text-teal-700"
        >
          Source code
        </a>
      </footer>
    </div>
  );
}

export default App;
