
export default function StudentDashboardLoading() {
  return (
    <div className="min-h-screen bg-[#f5f6f3] p-6">
      <div className="mx-auto max-w-6xl animate-pulse space-y-6">
        <div className="h-10 w-64 rounded-lg bg-gray-200" />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 rounded-xl bg-white shadow-sm"
            />
          ))}
        </div>

        <div className="h-64 rounded-xl bg-white shadow-sm" />
      </div>
    </div>
  );
}
