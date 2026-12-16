import type { Metadata } from "next";
import { Suspense } from "react";
import { ThankYouClient } from "@/components/ThankYouClient";

export const metadata: Metadata = {
  title: "Thank You for Your Support | Janaseva Ashrama",
  description:
    "Confirmation of your donation for 25 resident boys at Janaseva Ashrama Bengaluru. Eligible for Form 10AC Section 80G tax deduction.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ThankYouPage() {
  return (
    <div className="min-h-screen bg-sand/35 py-10 sm:py-16 px-4 sm:px-6">
      <Suspense
        fallback={
          <div className="mx-auto max-w-md p-12 text-center text-teal-950 font-bold">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-teal-900 border-t-transparent" />
            <p className="mt-4 text-sm font-semibold">Confirming your auspicious contribution...</p>
          </div>
        }
      >
        <ThankYouClient />
      </Suspense>
    </div>
  );
}
