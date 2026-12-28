import type { Metadata } from "next";
import {
  fetchPublicHospitalDirectory,
  formatDoctorName,
} from "@/lib/public-booking";
import { HospitalPortalClient } from "@/components/HospitalPortalClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await fetchPublicHospitalDirectory(slug);

  if (!result.data?.hospital) {
    return {
      title: "Page not found | Svasthix",
      robots: { index: false, follow: false },
    };
  }

  const { hospital, doctors } = result.data;
  const name = hospital.name || "Healthcare";
  const city = hospital.cityName || "";
  const title = `${name}${city ? ` — ${city}` : ""} | Book an Appointment`;
  const description = `Book an appointment with ${
    doctors.length === 1
      ? "our doctor"
      : `one of our ${doctors.length} doctors`
  } at ${name}${city ? `, ${city}` : ""}. Live availability and instant token confirmation.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function HealthcarePortalPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const result = await fetchPublicHospitalDirectory(slug);

  const hospital = result.data?.hospital;
  const doctors = result.data?.doctors ?? [];

  const jsonLd = hospital
    ? {
        "@context": "https://schema.org",
        "@type": "MedicalOrganization",
        name: hospital.name || "Healthcare",
        description: `Book an appointment with ${
          doctors.length === 1
            ? "our doctor"
            : `one of our ${doctors.length} doctors`
        } at ${hospital.name || "Healthcare"}${
          hospital.cityName ? `, ${hospital.cityName}` : ""
        }. Live availability and instant token confirmation.`,
        ...(hospital.mobile ? { telephone: hospital.mobile } : {}),
        address: {
          "@type": "PostalAddress",
          streetAddress: hospital.address || "",
          addressLocality: hospital.cityName || "",
          postalCode: hospital.pinCode || "",
          addressCountry: "IN",
        },
        employee: doctors.map((d) => ({
          "@type": "Physician",
          name: formatDoctorName(d.fullName),
          ...(d.specialty ? { medicalSpecialty: d.specialty } : {}),
        })),
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          id="sv-clinic-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <HospitalPortalClient
        slug={slug}
        initialData={result.data}
        initialLoadFailed={result.loadFailed}
        previewTemplate={typeof preview === "string" ? preview : undefined}
      />
    </>
  );
}
