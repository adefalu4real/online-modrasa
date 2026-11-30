
"use client";

import dynamic from "next/dynamic";

type Props = {
  fullName: string;
  matricNumber: string;
  course: string;
  email: string;
  phone: string;
  status: string;
  passportUrl: string;
};

const StudentIdPdfClient = dynamic<Props>(
  () => import("./studentIdPdfClient"),
  {
    ssr: false,
    loading: () => (
      <button
        type="button"
        disabled
        className="rounded-lg bg-gray-400 px-4 py-2 text-white"
      >
        Preparing PDF component...
      </button>
    ),
  }
);

export default function StudentIdPdf(props: Props) {
  return <StudentIdPdfClient {...props} />;
}
