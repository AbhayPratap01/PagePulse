import { useState } from "react";
import UrlForm from "./components/UrlForm";
import AuditResult from "./components/AuditResult";
import Loader from "./components/Loader";
import { auditWebsite } from "./services/api";

function App() {
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleAudit = async (url) => {
        try {
            setLoading(true);

            const data = await auditWebsite(url);

            setResult(data);
        } catch (error) {
            alert(error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
  <div className="min-h-screen bg-slate-100">
    <div className="max-w-6xl mx-auto px-6 py-10">

      <div className="text-center mb-10">
        <h1 className="text-5xl font-bold text-slate-800">
          PagePulse
        </h1>

        <p className="mt-3 text-gray-600 text-lg">
          Audit any website in seconds
        </p>
      </div>

      <UrlForm onAudit={handleAudit} />

      <div className="mt-10">
        {loading ? <Loader /> : <AuditResult result={result} />}
      </div>

      <footer className="mt-16 text-center text-sm text-gray-500">
        Built for Digital Heroes Training Task
      </footer>

    </div>
  </div>
);
}

export default App;