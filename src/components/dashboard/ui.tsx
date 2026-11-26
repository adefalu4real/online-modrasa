import type { ReactNode } from "react";

export function Card({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-[#dfe4e0] bg-white p-4 dark:border-[#26373a] dark:bg-[#152220] ${className}`}>
      {title && <h2 className="mb-3 font-serif text-xl font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

const tone: Record<string, string> = {
  active: "text-emerald-700 dark:text-emerald-400", paid: "text-emerald-700 dark:text-emerald-400",
  trial: "text-amber-700 dark:text-amber-400", due: "text-amber-700 dark:text-amber-400",
  paused: "text-red-700 dark:text-red-400", overdue: "text-red-700 dark:text-red-400",
};
export function Pill({ value }: { value: string }) {
  return <span className={`rounded-full bg-[#eaf1ee] px-2.5 py-0.5 text-xs font-semibold dark:bg-[#1b2d2b] ${tone[value] ?? ""}`}>{value}</span>;
}

export function PageHead({ title, sub, action }: { title: string; sub: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-serif text-3xl font-semibold">{title}</h1>
        <p className="text-sm text-[#5d6a66] dark:text-[#93a39e]">{sub}</p>
      </div>
      {action}
    </div>
  );
}
