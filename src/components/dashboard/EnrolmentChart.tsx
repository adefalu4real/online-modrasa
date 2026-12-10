export type EnrolmentPoint = {
  label: string;
  value: number;
};

export default function EnrolmentChart({
  data,
}: {
  data: EnrolmentPoint[];
}) {
  if (data.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-[#5d6a66] dark:text-[#93a39e]">
        No enrolment history available yet.
      </p>
    );
  }

  const max = Math.max(...data.map((item) => item.value), 1);
  const summary = data.map((item) => `${item.label} ${item.value}`).join(", ");

  return (
    <svg
      viewBox="0 0 380 165"
      width="100%"
      role="img"
      aria-label={`New enrolments per month: ${summary}`}
    >
      {data.map((item, index) => {
        const height = item.value === 0 ? 4 : Math.max((item.value / max) * 116, 8);
        const x = index * 60 + 20;

        return (
          <g
            key={item.label}
            className="fill-[#5d6a66] text-[11px] dark:fill-[#93a39e]"
          >
            <rect
              x={x}
              y={140 - height}
              width={34}
              height={height}
              rx={3}
              fill="#b8892b"
              opacity={index === data.length - 1 ? 1 : 0.6}
            />
            <text x={x + 17} y={156} textAnchor="middle">
              {item.label}
            </text>
            <text x={x + 17} y={134 - height} textAnchor="middle">
              {item.value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
