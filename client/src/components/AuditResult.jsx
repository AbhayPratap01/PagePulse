import ResultCard from "./ResultCard";
import {
    FaGlobe,
    FaClock,
    FaHeading,
    FaImage,
    FaFileAlt,
    FaAlignLeft,
} from "react-icons/fa";

function AuditResult({ result }) {
    if (!result) return null;

    const metrics = [
        {
            title: "HTTP Status",
            value: result.status,
            icon: <FaGlobe />,
        },
        {
            title: "Response Time",
            value: `${result.responseTime} ms`,
            icon: <FaClock />,
        },
        {
            title: "H1 Count",
            value: result.h1Count,
            icon: <FaHeading />,
        },
        {
            title: "Missing ALT Images",
            value: result.missingAltImages,
            icon: <FaImage />,
        },
        {
            title: "Word Count",
            value: result.wordCount,
            icon: <FaFileAlt />,
        },
    ];

    const statusColor =
    result.status >= 200 && result.status < 300
        ? "text-green-600"
        : result.status >= 300 && result.status < 400
        ? "text-yellow-600"
        : "text-red-600";

    return (
        <div className="space-y-8">

            <h2 className="text-3xl font-bold text-slate-800">
                Audit Report
            </h2>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {metrics.map((metric) => (
                    <ResultCard
                        key={metric.title}
                        title={metric.title}
                        value={metric.value}
                        icon={metric.icon}
                        valueClass={
                            metric.title === "HTTP Status"
                            ? statusColor
                            : "text-gray-800"
                        }
                    />
                ))}
            </div>

            {/* Title */}
            <ResultCard
                title="Title"
                value={result.title}
                icon={<FaFileAlt />}
            />

            {/* Meta Description */}
            <ResultCard
                title="Meta Description"
                value={result.metaDescription}
                icon={<FaAlignLeft />}
            />

        </div>
    );
}

export default AuditResult;