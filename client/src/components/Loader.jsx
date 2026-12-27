import { useEffect, useState } from "react";

function Loader() {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex items-center gap-3 text-stone-600">
      <span className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-teal-700 border-t-transparent" />
      <p>
        {slow
          ? "Waking up the free server. The first check can take about a minute."
          : "Checking the page..."}
      </p>
    </div>
  );
}

export default Loader;
