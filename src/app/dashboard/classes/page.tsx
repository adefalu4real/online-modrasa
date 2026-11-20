import ScheduleList from "@/components/dashboard/ScheduleList";
import { Card, PageHead } from "@/components/dashboard/ui";

export const metadata = { title: "Class schedule · Online Madrasah" };
const days = ["Sun", "Mon", "Tue", "Wed", "Thu"];
const grid: [string, string[]][] = [
  ["09:00", ["Qaida", "Qaida", "Arabic", "Qaida", "Qaida"]],
  ["11:00", ["Tajweed", "Fiqh", "Tajweed", "Fiqh", "Tajweed"]],
  ["14:00", ["Arabic", "Arabic", "Hifz", "Arabic", "Arabic"]],
  ["16:30", ["Hifz", "Hifz", "Hifz", "Hifz", "Hifz"]],
];

export default function ClassesPage() {
  return (
    <>
      <PageHead title="Class schedule" sub="This week, times in Jeddah (AST)" />
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-[#5d6a66] dark:text-[#93a39e]"><tr><th className="p-2.5">Time</th>{days.map((d) => <th key={d} className="p-2.5">{d}</th>)}</tr></thead>
          <tbody>{grid.map(([t, row]) => (
            <tr key={t} className="border-t border-[#dfe4e0] dark:border-[#26373a]"><td className="p-2.5 font-semibold">{t}</td>{row.map((x, i) => <td key={i} className="p-2.5">{x}</td>)}</tr>
          ))}</tbody>
        </table>
      </Card>
      <Card title="Today" className="mt-3.5"><ScheduleList /></Card>
    </>
  );
}
