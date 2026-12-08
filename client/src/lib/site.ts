
/**
 * Single source of truth for Geramia Construction site copy, imagery and
 * navigation. Keeping content here keeps the section components presentational.
 */

export const IMAGES = {
  hero: "/manus-storage/async-images/uVbPb5xDOMYrRh2JNQJGr8/image-1.webp",
  about: "/manus-storage/async-images/uVbPb5xDOMYrRh2JNQJGr8/image-2.webp",
  residential: "/manus-storage/async-images/uVbPb5xDOMYrRh2JNQJGr8/image-3.webp",
  commercial: "/manus-storage/async-images/uVbPb5xDOMYrRh2JNQJGr8/image-4.webp",
  civic: "/manus-storage/async-images/uVbPb5xDOMYrRh2JNQJGr8/image-5.webp",
  interior: "/manus-storage/async-images/iXcJD4dAAc5Whjorsb4F4O/image-1.webp",
  crew: "/manus-storage/async-images/iXcJD4dAAc5Whjorsb4F4O/image-2.webp",
  roadMarking1: "/images/geramia-road-marking-photos/geramia-road-marking-01.jpg",
  roadMarking2: "/images/geramia-road-marking-photos/geramia-road-marking-02.jpg",
  gardenEstate1: "/images/garden-estate-mansion/garden-estate-01.jpg",
gardenEstate2: "/images/garden-estate-mansion/garden-estate-02.jpg",
afaPackhouse1: "/images/eldoret-packhouse/afa-packhouse-01.png",
afaPackhouse2: "/images/eldoret-packhouse/afa-packhouse-02.png",

} as const;

export const NAV_LINKS = [
  { label: "Practice", href: "#practice", index: "01" },
  { label: "Services", href: "#services", index: "02" },
  { label: "Projects", href: "#work", index: "03" },
  { label: "Process", href: "#process", index: "04" },
  { label: "Contact", href: "#contact", index: "05" },
] as const;

export const HERO_STATS = [
  { value: 32, suffix: "+", label: "Projects delivered" },
  { value: 8, suffix: " yrs", label: "On site since 2018" },
  { value: 120000, suffix: " m²", label: "Total project area" },
] as const;
export const COMPANY = {
  name: "Geramia Construction Ltd",
  shortName: "Geramia",
  tagline: "Built on Trust, Driven by Quality.",
  established: 2018,
  email: "geramiaconstruction@gmail.com",
  phone: "+254713812404",
  phoneHref: "tel:+254713812404",
  office: "Ebony Towers, Tom Mboya Street, Starehe District, Nairobi",
  hours: "Mon – Fri, 08:00 – 18:00",
} as const;


export const STATS = [
  { value: 32, suffix: "+", label: "Projects delivered", note: "Across our portfolio" },
  { value: 2018, suffix: "", label: "Year established", note: "Building since 2018" },
  { value: 120000, suffix: " m²", label: "Project area", note: "Total project area" },
  { value: 25, suffix: "", label: "Team members", note: "Across our operations" },
] as const;

export const MARQUEE_ITEMS = [
  "Residential Construction",
  "Commercial Buildings",
  "Industrial Facilities",
  "Warehouses",
  "Cold Rooms",
  "Institutional Construction",
  "Road Markings",
] as const;

export const VALUES = [
  {
    title: "Quality workmanship",
    body: "We are committed to delivering construction work that reflects attention to detail, dependable standards and lasting value.",
  },
  {
    title: "Trust and reliability",
    body: "We value our client relationships and approach every project with professionalism, responsibility and a commitment to reliable delivery.",
  },
  {
    title: "Practical solutions",
    body: "From residential buildings to industrial facilities and road markings, we focus on solutions that respond to each project's requirements.",
  },
] as const;

export const CREDENTIALS = [
  "NCA Registered",
  "NCA 6 – Building Works",
  "NEMA Licensed",
  "KRA Compliant",
  "Insured & Certified",
];

export type Service = {
  index: string;
  title: string;
  body: string;
  tags: string[];
};

export const SERVICES: Service[] = [
  {
    index: "01",
    title: "Residential Construction",
    body: "Construction of modern homes, spacious mansions and two- to six-bedroom houses, designed to meet different residential needs.",
    tags: ["Modern Homes", "Mansions", "2–6 Bedroom Houses"],
  },
  {
    index: "02",
    title: "Commercial Construction",
    body: "Construction of commercial buildings and business premises, creating functional and durable spaces for business operations.",
    tags: ["Commercial Buildings", "Business Premises", "Building Works"],
  },
  {
    index: "03",
    title: "Industrial & Warehouse Construction",
    body: "Construction of warehouses and industrial facilities for storage, logistics, production and other operational needs.",
    tags: ["Warehouses", "Industrial Facilities", "Storage"],
  },
  {
    index: "04",
    title: "Cold Rooms & Storage Facilities",
    body: "Development of cold rooms and specialised storage facilities for temperature-sensitive goods and other storage requirements.",
    tags: ["Cold Rooms", "Storage Facilities", "Specialised Storage"],
  },
  {
    index: "05",
    title: "Institutional Construction",
    body: "Construction of student dormitories, hostels and lecture halls, alongside other educational and institutional facilities.",
    tags: ["Dormitories", "Hostels", "Lecture Halls"],
  },
  {  index: "06",
    title: "Road Marking",
    body: "Professional road marking for corporate premises, industrial facilities, airports, schools, churches and other public and private spaces.",
    tags: ["Road Markings", "Line Markings", "Pavement Markings"],
    
  },
];
export type Project = {
  slug: string;
  name: string;
  sector: string;
  location: string;
  year: string;
  scope: string;
  metric: string;
  image: string;
  secondaryImage?: string;
  accent: "lemon" | "glacier";
};

export const PROJECTS: Project[] = [
  {
    slug: "garden-estate",
    name: "Garden Estate Residence",
    sector: "Residential",
    location: "Garden Estate, Thika Road, Nairobi, Kenya",
    year: "2021",
    scope: "Construction of a four-bedroom residential mansionette.",
    metric: "4 bedrooms",
    image: IMAGES.gardenEstate1,
secondaryImage: IMAGES.gardenEstate2,
    accent: "glacier",
  },
  {
   slug: "eldoret-afa-packhouse",
  name: "AFA Packhouse",
  sector: "Industrial Construction",
  location: "Eldoret Airport, Eldoret, Kenya",
  year: "Ongoing",
  scope:
    "Construction of the AFA Packhouse, including a 300 m³ reinforced concrete underground water tank, waterproofing membrane installation and PVC waterbars.",
  metric: "300 m³ Underground Water Tank",
  image: IMAGES.afaPackhouse1,
  secondaryImage: IMAGES.afaPackhouse2,
  accent: "lemon",
  },
  {
    slug: "wajir-airport-road-marking",
    name: "Wajir Airport Road Marking",
    sector: "Road Marking",
    location: "Wajir Airport, Wajir County, Kenya",
    year: "2025",
    scope:
      "Road marking works at Wajir Airport, completed and handed over in 2025.",
    metric: "Completed & Handed Over",
    image: IMAGES.roadMarking1,
    secondaryImage: IMAGES.roadMarking2,
    accent: "glacier",
  },
];

export const PROCESS = [
  {
    index: "01",
    title: "Consultation & project assessment",
    body: "We begin by understanding your project requirements, objectives, site conditions and expectations to establish a clear foundation for the work ahead.",
    meta: "Initial assessment",
  },
  {
    index: "02",
    title: "Planning & preparation",
    body: "We develop the project approach by considering the required construction activities, materials, resources and practical site requirements.",
    meta: "Project planning",
  },
  {
    index: "03",
    title: "Construction & implementation",
    body: "Our team undertakes the agreed construction work with a focus on quality workmanship, safety, attention to detail and project requirements.",
    meta: "Project execution",
  },
  {
    index: "04",
    title: "Project completion & handover",
    body: "We bring the construction work to completion and coordinate the handover in line with the agreed project scope and requirements.",
    meta: "Final handover",
  },
] as const;


export const TESTIMONIALS = [
  {
    quote:
      "Eng. Gerald Kabanya and Geramia Construction delivered our eight-storey apartment building on schedule, with excellent attention to detail, safety and quality. The final result exceeded our expectations. I highly recommend their services.",
    name: "Margaret Mwaniki",
    role: "Owner – Eight-Storey Apartment Building",
    initials: "MM",
  },
  {
    quote:
      "Geramia Construction recently completed our four-bedroom maisonette with exceptional workmanship and professionalism. They exceeded our expectations in quality and finishing while meeting the agreed timeline. It was a pleasure working with their team.",
    name: "John Gacheru",
    role: "Client, Kimbo, Ruiru",
    initials: "JG",
  },
  {
    quote:
      "Working with Geramia Construction on our seven-bedroom mansionette in Garden Estate was a fantastic experience. They delivered excellent quality, maintained professionalism throughout and completed the project on time. I highly recommend them.",
    name: "John Wanjau",
    role: "Owner, Garden Estate, Nairobi",
    initials: "JW",
  },
  {
    quote:
      "Partnering with Geramia Constructions Ltd on our joint three-bedroom residential project in Mukurwe-ini was the best decision we made as brothers. From the foundations to the final finishes, their transparent and skilled team delivered workmanship that went well beyond our expectations. Most importantly, they completed and delivered the project on schedule. We highly recommend Geramia Constructions Ltd to anyone looking to have a construction project completed.",
    name: "Benjamin Mwangi",
    role: "Co-Client – Three-Bedroom Residential Project, Mukurwe-ini",
    initials: "BM",
  },
] as const;

export const PROJECT_TYPES = [
  "Residential Construction",
  "Commercial Construction",
  "Industrial & Warehouse Construction",
  "Cold Rooms & Storage Facilities",
  "Institutional Construction",
  "Road Marking",
  "Other",
] as const;

export const BUDGETS = [
  "KSh 200,000 – 499,999",
  "KSh 500,000 – 999,999",
  "KSh 1 million – 4.99 million",
  "KSh 5 million – 19.99 million",
  "KSh 20 million and above",
] as const;
