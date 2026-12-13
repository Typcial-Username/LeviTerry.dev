// Public copy for the aviation pages. Safe to import from client components:
// nothing here is private. Rates and switches live in src/config/aviation.yaml.

export const CERTIFICATE_IDS = [
  "student",
  "private",
  "instrument",
  "commercial",
  "cfi",
] as const;
export type CertificateId = (typeof CERTIFICATE_IDS)[number];

export const CERTIFICATE_LABELS: Record<CertificateId, string> = {
  student: "Student",
  private: "Private",
  instrument: "Instrument",
  commercial: "Commercial",
  cfi: "CFI",
};

export const SERVICE_IDS = ["log", "cfi", "contract", "ferry"] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];

export type ServiceCopy = {
  title: string;
  unlock: string;
  description: string;
  bullets: string[];
  unit: string;
  /** Shown in the rate slot when the config has no rate. */
  defaultRate?: string;
};

/** Cards on /fly, in display order. */
export const SERVICE_COPY: Record<Exclude<ServiceId, "log">, ServiceCopy> = {
  cfi: {
    title: "Flight instruction",
    unlock: "Available after CFI",
    description:
      "Private pilot training, flight reviews and checkride preparation, in your aircraft or a club or rental aircraft.",
    bullets: [
      "Online scheduling",
      "Ground and flight time billed separately",
      "Written notes after every lesson",
    ],
    unit: "/HR",
  },
  contract: {
    title: "Contract pilot",
    unlock: "Available after Commercial + Instrument",
    description:
      "I fly your aircraft on your behalf. You keep operational control, and the flight is conducted under Part 91.",
    bullets: [
      "Added as a named pilot on your policy",
      "Daily or hourly rate",
      "Business trips, demos and repositioning",
    ],
    unit: "/DAY",
  },
  ferry: {
    title: "Aircraft ferry",
    unlock: "Available after Commercial + Instrument",
    description:
      "Delivering your aircraft to a new home base, a paint or avionics shop, or its annual inspection. Each trip is quoted individually.",
    bullets: [
      "Logbook and airworthiness review first",
      "Help arranging a special flight permit",
      "Expenses and return travel quoted up front",
    ],
    unit: "/TRIP",
    defaultRate: "QUOTE",
  },
};

export const GOOD_TO_KNOW = [
  {
    title: "You provide the aircraft",
    body: "I offer pilot services only. A flight that includes the aircraft is a charter and requires a Part 135 operator.",
  },
  {
    title: "Insurance comes first",
    body: "Share your policy's pilot requirements, and I'll confirm whether I qualify before we schedule anything.",
  },
  {
    title: "Every ferry is reviewed",
    body: "I check logbooks, ADs and open squawks before accepting. An aircraft that isn't airworthy needs a special flight permit.",
  },
  {
    title: "Safety sets the schedule",
    body: "If the weather or the aircraft isn't right, we reschedule at no charge.",
  },
];

export const LESSON_TYPES = [
  { id: "ppl", name: "Private pilot lesson", length: "2.0 hr block" },
  { id: "bfr", name: "Flight review", length: "1 hr ground, 1 hr flight" },
  { id: "ground", name: "Ground lesson", length: "1.5 hr, in person or online" },
] as const;
export type LessonTypeId = (typeof LESSON_TYPES)[number]["id"];

export const AIRCRAFT_STATUS = [
  { id: "airworthy", label: "Airworthy, in annual, no open squawks" },
  { id: "ferry-permit", label: "Not airworthy, will need a special flight permit" },
  { id: "unsure", label: "Not sure" },
] as const;
export type AircraftStatusId = (typeof AIRCRAFT_STATUS)[number]["id"];
