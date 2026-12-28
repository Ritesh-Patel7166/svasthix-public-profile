import type { Metadata } from "next";
import { fetchPublicDoctorProfile } from "@/lib/public-booking";
import { BookingCancelClient } from "@/components/cancel/BookingCancelClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cancel Appointment | Svasthix",
  description: "Verify your mobile number and cancel an online appointment.",
  robots: { index: false, follow: false },
};

interface PageProps {
  searchParams: Promise<{
    from?: string;
    ref?: string;
  }>;
}

export default async function BookingCancelPage({ searchParams }: PageProps) {
  const { from, ref } = await searchParams;
  const fromSlug = typeof from === "string" ? from.trim() : "";
  const initialRef = typeof ref === "string" ? ref.trim() : "";

  if (!fromSlug) {
    return (
      <BookingCancelClient
        fromSlug=""
        initialRef={initialRef}
        initialState="missing"
        clinicName=""
        clinicPhone=""
      />
    );
  }

  const result = await fetchPublicDoctorProfile(fromSlug);
  // Only a definite 404 hides the form. A dropped connection still shows the form in default colours.
  if (result.status === 404 || (!result.data && !result.loadFailed)) {
    return (
      <BookingCancelClient
        fromSlug={fromSlug}
        initialRef={initialRef}
        initialState="missing"
        clinicName=""
        clinicPhone=""
      />
    );
  }

  const d = result.data;
  return (
    <BookingCancelClient
      fromSlug={fromSlug}
      initialRef={initialRef}
      initialState="ready"
      clinicName={d?.hospital?.name || ""}
      clinicPhone={d?.hospital?.mobile || ""}
      templateKey={d?.templateKey}
      themeColor={d?.themeColor}
    />
  );
}
