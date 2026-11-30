import type { Metadata } from "next";
import { Suspense } from "react";
import Referrals from "@/components/Referrals";

export const metadata: Metadata = { title: "Referrals · Shortlet Stay admin" };

export default function Page() {
  return (
    <Suspense>
      <Referrals />
    </Suspense>
  );
}
