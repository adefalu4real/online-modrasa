import Link from "next/link";

export type ScheduleRow = {
  id: string;
  time: string;
  title: string;
  tutor?: string | null;
  meetingLink?: string | null;
};

export default function ScheduleList({ items }: { items: ScheduleRow[] }) {
  if (items.length === 0) {
    return (
      <div className="py-6 text-center text-sm text-[#5d6a66] dark:text-[#93a39e]">
        <p>No active classes scheduled for today.</p>
        <Link
          href="/dashboard/classes"
          className="mt-2 inline-block font-semibold text-[#b8892b] hover:underline"
        >
          Manage class schedule →
        </Link>
      </div>
    );
  }

  return (
    <ul>
      {items.map((item) => (
        <li
          key={item.id}
          className="grid grid-cols-[64px_1fr_auto] items-center gap-3 border-b border-[#dfe4e0] py-2.5 last:border-0 dark:border-[#26373a]"
        >
          <time className="font-semibold text-[#064e3b] dark:text-emerald-400">
            {item.time}
          </time>
          <div className="min-w-0">
            <p className="truncate font-medium">{item.title}</p>
            {item.meetingLink && (
              <a
                href={item.meetingLink}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#b8892b] hover:underline"
              >
                Class link
              </a>
            )}
          </div>
          <span className="text-sm text-[#5d6a66] dark:text-[#93a39e]">
            {item.tutor || "Unassigned"}
          </span>
        </li>
      ))}
    </ul>
  );
}
