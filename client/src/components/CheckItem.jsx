const STYLES = {
  pass: { icon: "✓", label: "Passed", className: "bg-emerald-100 text-emerald-800" },
  warn: { icon: "!", label: "Could be better", className: "bg-amber-100 text-amber-900" },
  fail: { icon: "✕", label: "Needs fixing", className: "bg-red-100 text-red-800" },
};

function CheckItem({ check }) {
  const { icon, label, className } = STYLES[check.status];

  return (
    <li className="flex gap-4 p-4 sm:p-5">
      <span
        aria-hidden="true"
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${className}`}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <h3 className="font-semibold">
          {check.name}
          <span className="sr-only"> ({label})</span>
        </h3>
        <p className="wrap-anywhere text-stone-700">{check.message}</p>
        {check.fix && (
          <p className="mt-1 wrap-anywhere text-stone-600">
            <strong className="font-semibold text-stone-800">Fix: </strong>
            {check.fix}
          </p>
        )}
      </div>
    </li>
  );
}

export default CheckItem;
