export type Status = "active" | "trial" | "paused";
export type Fee = "paid" | "due" | "overdue";
export type Student = { name: string; course: string; status: Status; fee: Fee; att: string };

export const courses = [
  { id: "qaida", name: "Noorani Qaida", tutor: "Ustadh Bilal", cap: 20, level: "Beginner", taught: 72 },
  { id: "tajweed", name: "Tajweed Essentials", tutor: "Ustadha Maryam", cap: 16, level: "Intermediate", taught: 48 },
  { id: "hifz", name: "Hifz Programme", tutor: "Qari Idris", cap: 12, level: "Advanced", taught: 35 },
  { id: "arabic", name: "Arabic Language", tutor: "Ustadha Hana", cap: 18, level: "All levels", taught: 60 },
  { id: "fiqh", name: "Fiqh of Daily Life", tutor: "Shaykh Omar", cap: 25, level: "Intermediate", taught: 25 },
];

export const initialStudents: Student[] = [
  { name: "Aisha Rahman", course: "qaida", status: "active", fee: "paid", att: "98%" },
  { name: "Yusuf Khan", course: "hifz", status: "active", fee: "paid", att: "95%" },
  { name: "Zainab Ali", course: "tajweed", status: "active", fee: "due", att: "91%" },
  { name: "Omar Farooq", course: "arabic", status: "trial", fee: "due", att: "88%" },
  { name: "Maryam Siddiqui", course: "qaida", status: "active", fee: "paid", att: "100%" },
  { name: "Ibrahim Hassan", course: "fiqh", status: "paused", fee: "overdue", att: "62%" },
];

export const todaySchedule = [
  { time: "09:00", title: "Noorani Qaida · Group A", tutor: "Ustadh Bilal" },
  { time: "11:00", title: "Tajweed Essentials", tutor: "Ustadha Maryam", now: true },
  { time: "Dhuhr", title: "Prayer break · 12:15", prayer: true },
  { time: "14:00", title: "Arabic Language", tutor: "Ustadha Hana" },
  { time: "Asr", title: "Prayer break · 15:40", prayer: true },
  { time: "16:30", title: "Hifz review", tutor: "Qari Idris" },
];

export const enrolments = [
  { m: "Jun", v: 18 }, { m: "Jul", v: 26 }, { m: "Aug", v: 41 },
  { m: "Sep", v: 35 }, { m: "Oct", v: 52 }, { m: "Nov", v: 47 },
];

export const courseName = (id: string) => courses.find((c) => c.id === id)?.name ?? id;
