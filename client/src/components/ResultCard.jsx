function ResultCard({ title, value, icon, valueClass = "text-gray-800" }) {
    return (
    <div className="bg-white rounded-xl shadow-md p-5 border border-gray-200 hover:shadow-lg transition duration-300">

        <div className="flex items-center gap-3 mb-3">

            <div className="text-blue-600 text-2xl">
                {icon}
            </div>

            <h3 className="text-gray-500 text-sm font-semibold uppercase tracking-wide">
                {title}
            </h3>

        </div>

        <p
    className={`text-3xl font-bold wrap-break-words ${valueClass}`}
>
    {value}
</p>

    </div>
);
}

export default ResultCard;