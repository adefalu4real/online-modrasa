
// import Link from "next/link";
// import { ArrowRight, GraduationCap, ShieldCheck } from "lucide-react";

// export default function PortalAccess() {
//   return (
//     <section className="bg-[#f7f8f2] px-4 py-20 sm:px-6 lg:px-8">
//       <div className="mx-auto max-w-6xl">
//         <div className="mx-auto mb-12 max-w-2xl text-center">
//           <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[#a78642]">
//             Member Access
//           </span>

//           <h2 className="mt-4 text-3xl font-bold text-[#26352d] sm:text-4xl">
//             Welcome to Your Portal
//           </h2>

//           <p className="mt-4 text-base leading-7 text-[#7c847c]">
//             Sign in to access your dedicated space at Noorul Ilm
//             Online Madrasah. Choose the portal that applies to you.
//           </p>
//         </div>

//         <div className="grid gap-7 md:grid-cols-2">
//           {/* Student Portal */}
//           <div className="rounded-3xl border border-[#e5e9df] bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-10">
//             <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#edf4e9] text-[#24543e]">
//               <GraduationCap size={34} />
//             </div>

//             <h3 className="mt-7 text-2xl font-bold text-[#26352d]">
//               Student Portal
//             </h3>

//             <p className="mt-4 text-sm leading-7 text-[#7c847c]">
//               Continue your learning journey, access your enrolled
//               courses, monitor your progress, view announcements
//               and generate your student ID card.
//             </p>

//             <Link
//               href="/student/login"
//               className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-xl bg-[#24543e] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#173e31]"
//             >
//               Student Sign In
//               <ArrowRight size={18} />
//             </Link>
//           </div>

//           {/* Admin Portal */}
//           <div className="rounded-3xl border border-[#e5e9df] bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-10">
//             <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f8f2e5] text-[#a78642]">
//               <ShieldCheck size={34} />
//             </div>

//             <h3 className="mt-7 text-2xl font-bold text-[#26352d]">
//               Admin Portal
//             </h3>

//             <p className="mt-4 text-sm leading-7 text-[#7c847c]">
//               Access the administration dashboard to manage student
//               registrations, courses, class schedules, passports
//               and other madrasah activities.
//             </p>

//             <Link
//               href="/admin/login"
//               className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-xl border border-[#c5a45d] bg-[#fbf8f0] px-6 py-4 text-sm font-bold text-[#80632b] transition hover:bg-[#f3ead5]"
//             >
//               Admin Sign In
//               <ArrowRight size={18} />
//             </Link>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }
