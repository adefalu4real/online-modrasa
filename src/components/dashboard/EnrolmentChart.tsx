import { enrolments } from "./data";

export default function EnrolmentChart() {
  const max = Math.max(...enrolments.map((e) => e.v));
  const summary = enrolments.map((e) => `${e.m} ${e.v}`).join(", ");
  return (
    <svg viewBox="0 0 380 165" width="100%" role="img" aria-label={`New enrolments per month: ${summary}`}>
      {enrolments.map((e, i) => {
        const h = (e.v / max) * 120;
        const x = i * 60 + 20;
        return (
          <g key={e.m} className="fill-[#5d6a66] text-[11px] dark:fill-[#93a39e]">
            <rect x={x} y={140 - h} width={34} height={h} rx={3} fill="#b8892b" opacity={i === enrolments.length - 1 ? 1 : 0.55} />
            <text x={x + 17} y={156} textAnchor="middle">{e.m}</text>
            <text x={x + 17} y={134 - h} textAnchor="middle">{e.v}</text>
          </g>
        );
      })}
    </svg>
  );
}
