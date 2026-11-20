import { todaySchedule } from "./data";

export default function ScheduleList() {
  return (
    <ul>
      {todaySchedule.map((r) => (
        <li key={r.time} className={`grid grid-cols-[64px_1fr_auto] items-center gap-3 border-b border-[#dfe4e0] py-2.5 last:border-0 dark:border-[#26373a] ${r.now ? "pl-2.5 shadow-[-3px_0_0_#b8892b]" : ""} ${r.prayer ? "font-serif text-[#b8892b]" : ""}`}>
          <time className="font-semibold">{r.time}</time>
          <span>{r.title}</span>
          <span className="text-sm text-[#5d6a66] dark:text-[#93a39e]">{r.tutor}</span>
        </li>
      ))}
    </ul>
  );
}
