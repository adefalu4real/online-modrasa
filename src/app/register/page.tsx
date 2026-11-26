"use client";

import { Suspense } from "react";
import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF8F1] flex items-center justify-center px-4 py-20">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}