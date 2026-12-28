import type {
  LiveTokenMirror,
  PublicDoctorHospital,
  PublicDoctorProfile,
} from "@/types/public-booking";

export interface NavItem {
  id: string;
  label: string;
}

export interface TrustCard {
  icon: string;
  key: string;
  value: string;
  sub?: string;
}

export interface FactItem {
  icon: string;
  title: string;
  detail?: string;
}

export interface HoursRun {
  label: string;
  hours: string;
  open: boolean;
  today: boolean;
}

export interface SocialEntry {
  key: string;
  url: string;
  label: string;
}

export interface TestimonialItem {
  quote: string;
  name: string;
  relation?: string;
}

export interface DoctorViewModel {
  identifier: string;
  doctor: PublicDoctorProfile;
  hospital: PublicDoctorHospital | null;
  liveTokenMirror: LiveTokenMirror | null;
  doctorDisplayName: string;
  reviewCountLabel: string;
  phone: string;
  whatsappHref: string;
  degrees: string[];
  addressLine: string;
  hoursLine: string;
  workingDaysLine: string;
  hoursRuns: HoursRun[];
  trustCards: TrustCard[];
  facts: FactItem[];
  showAbout: boolean;
  showServices: boolean;
  showGallery: boolean;
  showClinic: boolean;
  showLiveQueue: boolean;
  testimonials: TestimonialItem[];
  hasRating: boolean;
  leaveNotices: string[];
  navItems: NavItem[];
  activeSection: string;
  isStuck: boolean;
  nextFree: string;
  nextFreeKnown: boolean;
  mapUrl: string;
  directionsHref: string;
  socialEntries: SocialEntry[];
  logoFailed: boolean;
  doctorPhotoFailed: boolean;
  galleryImages: string[];
  failedServiceImages: Set<number>;
  heading: (key: string, fallback: string) => string;
  resolveImageUrl: (path: string | null | undefined) => string;
  formatTime: (timeStr?: string) => string;
  itemIcon: (text: unknown) => string;
  scrollTo: (id: string) => void;
  openBooking: () => void;
  onLogoError: () => void;
  onDoctorPhotoError: () => void;
  onGalleryImageError: (src: string) => void;
  onServiceImageError: (index: number) => void;
  onServiceImageLoad: (
    event: React.SyntheticEvent<HTMLImageElement>,
    index: number
  ) => void;
}
