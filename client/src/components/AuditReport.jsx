import CheckItem from "./CheckItem";

const ORDER = { fail: 0, warn: 1, pass: 2 };

function AuditReport({ result }) {
  const checks = [...(result.checks ?? [])].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const passed = checks.filter(({ status }) => status === "pass").length;

  const details = [
    ["HTTP status", result.status],
    ["Response time", `${result.responseTime} ms`],
    ["Words", result.wordCount.toLocaleString()],
    ["Images", result.totalImages],
  ];

  return (
    <article>
      <header className="mb-6">
        <h2 className="text-2xl font-bold">
          {passed} of {checks.length} checks passed
        </h2>
        <p className="mt-1 break-all text-stone-600">{result.finalUrl ?? result.url}</p>
      </header>

      <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
        {checks.map((check) => (
          <CheckItem key={check.name} check={check} />
        ))}
      </ul>

      <h3 className="mb-3 mt-10 text-lg font-bold">What we read from the page</h3>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-stone-600">{label}</dt>
            <dd className="text-xl font-semibold">{value}</dd>
          </div>
        ))}
        <TextDetail label="Title" value={result.title} />
        <TextDetail label="Meta description" value={result.metaDescription} />
      </dl>
    </article>
  );
}

function TextDetail({ label, value }) {
  return (
    <div className="col-span-full">
      <dt className="text-sm text-stone-600">{label}</dt>
      <dd className="wrap-anywhere">
        {value ?? <span className="text-stone-600">Not found</span>}
      </dd>
    </div>
  );
}

export default AuditReport;
