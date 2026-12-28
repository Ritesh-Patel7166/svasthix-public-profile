import type { Metadata } from "next";
import {
  fetchPublicDoctorProfile,
  formatDoctorName,
  resolveImageUrl,
} from "@/lib/public-booking";
import { formatTime24 } from "@/lib/date-utils";
import { DoctorBookingClient } from "@/components/doctor/DoctorBookingClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    preview?: string;
    section?: string;
    book?: string;
  }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchPublicDoctorProfile(slug);
  const doctor = result.data;

  if (!doctor) {
    return {
      title: "Page not found | Svasthix",
      robots: { index: false, follow: false },
    };
  }

  const name = formatDoctorName(doctor.fullName);
  const specialty = doctor.specialty || "";
  const clinic = doctor.hospital?.name || "";
  const city = doctor.hospital?.cityName || "";
  const title = `${name}${specialty ? ` — ${specialty}` : ""}${city ? ` in ${city}` : ""} | Book Appointment`;
  const description =
    (doctor.bio || "").slice(0, 155) ||
    `Book an appointment online with ${name}${specialty ? `, ${specialty}` : ""}${clinic ? ` at ${clinic}` : ""}${city ? `, ${city}` : ""}.`;
  const image = resolveImageUrl(doctor.profileImage);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

const DAY_CODES: Record<string, string> = {
  Monday: "Mo",
  Tuesday: "Tu",
  Wednesday: "We",
  Thursday: "Th",
  Friday: "Fr",
  Saturday: "Sa",
  Sunday: "Su",
};

export default async function CareDoctorPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const { preview, section, book } = await searchParams;
  const result = await fetchPublicDoctorProfile(slug);
  const doctor = result.data;

  let jsonLd: Record<string, unknown> | null = null;
  if (doctor) {
    const name = formatDoctorName(doctor.fullName);
    const specialty = doctor.specialty || "";
    const clinic = doctor.hospital?.name || "";
    const city = doctor.hospital?.cityName || "";
    const image = resolveImageUrl(doctor.profileImage);
    const phone = String(doctor.hospital?.mobile || "")
      .replace(/\D/g, "")
      .slice(-10);
    const days = (doctor.workingDays || [])
      .map((d) => DAY_CODES[d])
      .filter(Boolean);
    const description =
      (doctor.bio || "").slice(0, 155) ||
      `Book an appointment online with ${name}${specialty ? `, ${specialty}` : ""}${clinic ? ` at ${clinic}` : ""}${city ? `, ${city}` : ""}.`;

    jsonLd = {
      "@context": "https://schema.org",
      "@type": "MedicalBusiness",
      name: [name, clinic].filter(Boolean).join(" — "),
      description,
      ...(image ? { image } : {}),
      ...(phone ? { telephone: phone } : {}),
      address: {
        "@type": "PostalAddress",
        streetAddress: doctor.hospital?.address || "",
        addressLocality: city,
        postalCode: doctor.hospital?.pinCode || "",
        addressCountry: "IN",
      },
      ...(specialty ? { medicalSpecialty: specialty } : {}),
      ...(days.length && doctor.startTime && doctor.endTime
        ? {
            openingHours: `${days.join(",")} ${formatTime24(doctor.startTime)}-${formatTime24(doctor.endTime)}`,
          }
        : {}),
      physician: {
        "@type": "Physician",
        name,
        ...(specialty ? { medicalSpecialty: specialty } : {}),
        ...(doctor.degrees ? { hasCredential: doctor.degrees } : {}),
      },
    };
  }

  return (
    <>
      {jsonLd && (
        <script
          id="sv-doctor-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <DoctorBookingClient
        slug={slug}
        initialDoctor={doctor}
        initialLoadFailed={result.loadFailed}
        previewTemplate={typeof preview === "string" ? preview : undefined}
        initialSection={typeof section === "string" ? section : undefined}
        autoOpenBooking={Boolean(book)}
      />
    </>
  );
}
