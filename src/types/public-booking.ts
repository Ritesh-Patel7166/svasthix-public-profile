/* eslint-disable @typescript-eslint/no-explicit-any */

export interface ApiErrorInfo {
  status: number;
  message: string;
  data?: any;
}

export class ApiRequestError extends Error {
  status: number;
  data: any;

  constructor(status: number, message: string, data?: any) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.data = data;
  }
}

export interface DoctorServiceItem {
  name?: string;
  title?: string;
  description?: string;
  price?: number;
  imageUrl?: string;
}

export interface DoctorTestimonial {
  quote: string;
  name: string;
  relation?: string;
}

export interface DoctorFaq {
  question: string;
  answer: string;
}

export interface DoctorEducation {
  degree?: string;
  title?: string;
  institution?: string;
  college?: string;
  year?: string | number;
}

export interface DoctorAward {
  title?: string;
  name?: string;
  issuer?: string;
  year?: string | number;
}

export interface DoctorUpcomingLeave {
  startDate: string;
  endDate: string;
  reason?: string;
}

export interface LiveTokenMirror {
  currentTokenServing?: string | number | null;
  patientsInQueue?: number;
}

export interface PublicDoctorHospital {
  hospitalID?: string;
  name?: string;
  logoURL?: string;
  address?: string;
  cityName?: string;
  pinCode?: string;
  mobile?: string;
  email?: string;
  slug?: string;
}

export interface PublicDoctorProfile {
  doctorID: string;
  doctorProfileID?: string;
  slug?: string;
  fullName?: string;
  profileImage?: string | null;
  specialty?: string;
  degrees?: string;
  tagline?: string;
  bio?: string;
  registrationNumber?: string;
  registrationCouncil?: string;
  systemOfMedicine?: string;
  experienceYears?: number | null;
  firstVisitCharge?: number;
  followUpCharge?: number;
  firstVisitDuration?: number;
  followUpDuration?: number;
  slotDuration?: number;
  startTime?: string;
  endTime?: string;
  workingDays?: string[];
  hasBreakTime?: boolean;
  breakStartTime?: string;
  breakEndTime?: string;
  isPublicBookingEnabled?: boolean;
  isClinicOpenNow?: boolean;
  statusMessage?: string;
  templateKey?: string;
  themeColor?: string | null;
  whatsappNumber?: string;
  landlineNumber?: string;
  contactEmail?: string;
  landmarkDirections?: string;
  googleMapsUrl?: string;
  googleRating?: number | null;
  googleReviewCount?: number | null;
  googleReviewUrl?: string;
  sectionHeadings?: Record<string, string>;
  sectionVisibility?: Record<string, boolean>;
  servicesList?: DoctorServiceItem[];
  expertiseTags?: string[];
  whenToConsult?: string[];
  clinicAmenities?: string[];
  acceptedInsurances?: string[];
  galleryImages?: string[];
  educationTimeline?: DoctorEducation[];
  awards?: DoctorAward[];
  languagesSpoken?: string[];
  memberships?: string[];
  hospitalAccreditations?: string[];
  textTestimonials?: DoctorTestimonial[];
  faqs?: DoctorFaq[];
  upcomingLeaves?: DoctorUpcomingLeave[];
  socialLinks?: Record<string, string>;
  customHtmlContent?: string;
  hospital?: PublicDoctorHospital;
  liveTokenMirror?: LiveTokenMirror | null;
  [key: string]: any;
}

export interface DoctorFetchResult {
  data: PublicDoctorProfile | null;
  status: number;
  loadFailed: boolean;
  errorMessage: string;
}

export interface SavedPatientProfile {
  patientID: string;
  fullName: string;
  gender?: string;
  age?: number | string | null;
}

export interface BookingConfirmation {
  tokenNumber: string | number;
  appointmentUniqueID?: string;
  appointmentStatus?: string;
  appointmentDate?: string;
  timeSlot?: string;
  patientName?: string;
  doctorName?: string;
  hospitalName?: string;
  hospitalAddress?: string;
  visitingCharge?: number;
  mobile?: string;
  dayLong: string;
  visitType: VisitType;
  patientMeta: string;
  [key: string]: any;
}

export type VisitType = "First Visit" | "Follow-up";
