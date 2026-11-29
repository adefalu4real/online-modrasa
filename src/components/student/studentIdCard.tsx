
"use client";

import Image from "next/image";

type Props = {
  fullName: string;
  matricNumber: string;
  course: string;
  email: string;
  phone: string;
  status: string;
  passportUrl: string;
};

export default function StudentIdCard({
  fullName,
  matricNumber,
  course,
  email,
  phone,
  status,
  passportUrl,
}: Props) {
  return (
    <div className="space-y-5">
      <div className="student-id-print-area">
        <div className="student-id-card relative mx-auto aspect-[1.586/1] w-full max-w-[520px] overflow-hidden rounded-2xl border border-[#c5a45b] bg-[#173e31] p-4 text-white shadow-xl sm:p-6">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full border border-[#c5a45b]/30" />
          <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full border border-[#c5a45b]/20" />

          <div className="relative flex items-center gap-3 border-b border-[#c5a45b]/60 pb-3">
            <Image
              src="/images/noorul-ilm-logo.png"
              alt="Noorul Ilm logo"
              width={55}
              height={55}
              className="h-12 w-12 rounded-full bg-white object-contain p-1"
            />

            <div className="min-w-0">
              <h2 className="text-sm font-extrabold tracking-wide text-[#e8cf91] sm:text-lg">
                NOORUL ILM
              </h2>
              <p className="text-[9px] font-medium tracking-[0.18em] text-white sm:text-xs">
                ONLINE MADRASAH
              </p>
              <p className="mt-1 text-[8px] font-semibold tracking-widest text-[#e8cf91] sm:text-[10px]">
                STUDENT IDENTITY CARD
              </p>
            </div>
          </div>

          <div className="relative mt-4 flex gap-3 sm:mt-5 sm:gap-5">
            <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border-2 border-[#c5a45b] bg-white sm:h-32 sm:w-28">
              <img
                src={passportUrl}
                alt={`${fullName} passport photograph`}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div>
                <p className="text-[8px] uppercase tracking-wider text-[#e8cf91] sm:text-[10px]">
                  Student Name
                </p>
                <p className="truncate text-xs font-bold sm:text-base">
                  {fullName}
                </p>
              </div>

              <div>
                <p className="text-[8px] uppercase tracking-wider text-[#e8cf91] sm:text-[10px]">
                  Matriculation Number
                </p>
                <p className="text-[10px] font-bold tracking-wide sm:text-sm">
                  {matricNumber}
                </p>
              </div>

              <div>
                <p className="text-[8px] uppercase tracking-wider text-[#e8cf91] sm:text-[10px]">
                  Programme
                </p>
                <p className="truncate text-[10px] font-semibold sm:text-sm">
                  {course}
                </p>
              </div>
            </div>
          </div>

          <div className="relative mt-3 flex items-center justify-between border-t border-[#c5a45b]/50 pt-2 sm:mt-4">
            <div>
              <p className="text-[8px] text-[#e8cf91] sm:text-[9px]">
                STUDENT STATUS
              </p>
              <p className="text-[9px] font-bold uppercase sm:text-xs">
                {status}
              </p>
            </div>

            <p className="text-right text-[8px] font-semibold tracking-wider text-[#e8cf91] sm:text-[10px]">
              LIGHT OF KNOWLEDGE
              <br />
              نور العلم
            </p>
          </div>
        </div>
      </div>

      <div className="no-print mx-auto flex max-w-[520px] flex-col gap-3">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-xl bg-[#173e31] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#245943]"
        >
          Print / Download Student ID Card
        </button>

        <p className="text-center text-xs text-gray-500">
          You can select Save as PDF in your browser&aposs print window.
        </p>
      </div>

      <style jsx global>{`
        @media print {
          @page {
            size: 3.375in 2.125in;
            margin: 0;
          }

          body * {
            visibility: hidden !important;
          }

          .student-id-print-area,
          .student-id-print-area * {
            visibility: visible !important;
          }

          .student-id-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 3.375in !important;
            height: 2.125in !important;
          }

          .student-id-card {
            width: 3.375in !important;
            height: 2.125in !important;
            max-width: none !important;
            aspect-ratio: auto !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            print-color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
          }

          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
