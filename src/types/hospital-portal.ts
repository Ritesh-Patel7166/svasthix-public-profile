export type DoctorLiveStatus = "AVAILABLE" | "OFF_DUTY" | "ON_LEAVE";

export interface PublicDoctor {
  doctorID: string;
  doctorProfileID: string;
  slug: string;
  fullName: string;
  profileImage: string | null;
  specialty: string;
  degrees: string;
  bio: string;
  expertiseTags: string[];
  liveStatus: DoctorLiveStatus;
  statusMessage: string;
  startTime: string;
  endTime: string;
  workingDays: string[];
  firstVisitCharge: number;
  followUpCharge: number;
  tagline: string;
  experienceYears: number | null;
  languagesSpoken: string[];
  googleRating: number | null;
  googleReviewCount: number | null;
}

export interface PublicHospital {
  hospitalID: string;
  name: string;
  logoURL: string | null;
  address: string;
  cityName: string;
  pinCode: string;
  mobile: string;
  email: string;
  slug: string;
  startTime: string;
  endTime: string;
  workingDays: string[];
  themeColor: string | null;
  themeStyle: string;
  templateKey: string;
  accreditations: string[];
  landmarkDirections: string;
  googleMapsUrl: string;
  coverImageUrl: string | null;
  galleryImages: string[];
  clinicAmenities: string[];
  whatsappNumber: string;
}

export interface HospitalDirectoryData {
  hospital: PublicHospital;
  doctorsCount: number;
  doctors: PublicDoctor[];
}

export interface HospitalDirectoryResponse {
  success: boolean;
  message?: string;
  data: HospitalDirectoryData | null;
}

export interface HospitalFetchResult {
  data: HospitalDirectoryData | null;
  status: number;
  loadFailed: boolean;
}
