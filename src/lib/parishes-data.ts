export const HOME_PARISH_STORAGE_KEY = "rccg_home_parish_v1";

export interface StoredHomeParish {
  slug: string;
  name: string;
  province: string;
  zone: string;
  area: string;
  city: string;
  address: string;
  pastorName: string;
  pastorPhone: string;
  streamUrl?: string | null;
}

export interface ParishRecord {
  id: number;
  slug: string;
  name: string;
  province: string;
  zone: string;
  area: string;
  city: string;
  state: string;
  address: string;
  pastorName: string;
  pastorPhone: string;
  whatsappNumber: string | null;
  sundayServiceTime: string;
  midweekServiceTime: string;
  streamUrl: string | null;
  mapUrl: string | null;
  latitude?: number | null;
  longitude?: number | null;
  isProvincialHq: boolean;
}

export interface HouseFellowshipRecord {
  id: number;
  parishSlug: string;
  parishName?: string;
  centerName: string;
  area: string;
  address: string;
  hostName: string;
  leaderPhone: string;
  meetingDay: string;
  meetingTime: string;
  latitude?: number | null;
  longitude?: number | null;
}

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const DEMO_PARISHES: ParishRecord[] = [
  {
    id: 1,
    slug: "grace-covenant-provincial-hq",
    name: "Grace Covenant Cathedral (Provincial HQ)",
    province: "Lagos Province 44",
    zone: "Victoria Island / Lekki Zone",
    area: "Lekki Phase 1 Area",
    city: "Lekki",
    state: "Lagos",
    address: "14 Admiralty Way, Lekki Phase 1, Lagos",
    pastorName: "Pastor Adewale Ogunleye",
    pastorPhone: "+234 803 555 0140",
    whatsappNumber: "2348035550140",
    sundayServiceTime: "7:30 AM & 9:30 AM",
    midweekServiceTime: "Tue Digging Deep 6:00 PM · Thu Faith Clinic 6:00 PM",
    streamUrl: "https://www.youtube.com/embed/jfKfPfyJRdk",
    mapUrl: "https://maps.google.com/?q=Admiralty+Way+Lekki+Phase+1+Lagos",
    latitude: 6.4474,
    longitude: 3.4723,
    isProvincialHq: true,
  },
  {
    id: 2,
    slug: "kings-court-vi-parish",
    name: "King's Court Parish",
    province: "Lagos Province 44",
    zone: "Victoria Island / Lekki Zone",
    area: "Victoria Island Area",
    city: "Victoria Island",
    state: "Lagos",
    address: "3 Adeola Odeku Street, Victoria Island, Lagos",
    pastorName: "Pastor Tunde Balogun",
    pastorPhone: "+234 803 555 0141",
    whatsappNumber: "2348035550141",
    sundayServiceTime: "8:00 AM & 10:00 AM",
    midweekServiceTime: "Tue Digging Deep 6:30 PM · Thu Faith Clinic 6:30 PM",
    streamUrl: "https://www.youtube.com/embed/jfKfPfyJRdk",
    mapUrl: "https://maps.google.com/?q=Adeola+Odeku+Victoria+Island+Lagos",
    latitude: 6.4281,
    longitude: 3.4219,
    isProvincialHq: false,
  },
  {
    id: 3,
    slug: "living-spring-ikoyi",
    name: "Living Spring Zonal Parish",
    province: "Lagos Province 44",
    zone: "Ikoyi / Obalende Zone",
    area: "Old Ikoyi Area",
    city: "Ikoyi",
    state: "Lagos",
    address: "22 Bourdillon Road, Old Ikoyi, Lagos",
    pastorName: "Pastor Funke Adeyemi",
    pastorPhone: "+234 803 555 0142",
    whatsappNumber: "2348035550142",
    sundayServiceTime: "8:30 AM",
    midweekServiceTime: "Tue 6:00 PM · Thu 6:00 PM",
    streamUrl: null,
    mapUrl: "https://maps.google.com/?q=Bourdillon+Road+Ikoyi+Lagos",
    latitude: 6.4549,
    longitude: 3.4346,
    isProvincialHq: false,
  },
  {
    id: 4,
    slug: "covenant-peace-ajah",
    name: "Covenant of Peace Parish",
    province: "Lagos Province 44",
    zone: "Ajah / Sangotedo Zone",
    area: "Chevron / Orchid Area",
    city: "Ajah",
    state: "Lagos",
    address: "18 Orchid Road, off Lekki-Epe Expressway, Ajah, Lagos",
    pastorName: "Pastor Chidi Nwosu",
    pastorPhone: "+234 803 555 0143",
    whatsappNumber: "2348035550143",
    sundayServiceTime: "7:30 AM & 9:30 AM",
    midweekServiceTime: "Tue 6:00 PM · Thu 6:00 PM",
    streamUrl: null,
    mapUrl: "https://maps.google.com/?q=Orchid+Road+Ajah+Lagos",
    latitude: 6.4408,
    longitude: 3.5391,
    isProvincialHq: false,
  },
  {
    id: 5,
    slug: "city-of-david-ikeja",
    name: "City of David Provincial HQ",
    province: "Lagos Province 21",
    zone: "Ikeja GRA / Alausa Zone",
    area: "Ikeja GRA Area",
    city: "Ikeja",
    state: "Lagos",
    address: "9 Joel Ogunnaike Street, Ikeja GRA, Lagos",
    pastorName: "Pastor Samuel Adebayo",
    pastorPhone: "+234 803 555 0144",
    whatsappNumber: "2348035550144",
    sundayServiceTime: "7:30 AM & 9:45 AM",
    midweekServiceTime: "Tue Digging Deep 6:00 PM · Thu Faith Clinic 6:00 PM",
    streamUrl: "https://www.youtube.com/embed/jfKfPfyJRdk",
    mapUrl: "https://maps.google.com/?q=Joel+Ogunnaike+Ikeja+GRA+Lagos",
    latitude: 6.5833,
    longitude: 3.3568,
    isProvincialHq: true,
  },
  {
    id: 6,
    slug: "new-dawn-yaba-youth",
    name: "New Dawn Youth & Young Adults Parish",
    province: "Lagos Province 21",
    zone: "Yaba / Surulere Zone",
    area: "Yaba Area",
    city: "Yaba",
    state: "Lagos",
    address: "45 Herbert Macaulay Way, Yaba, Lagos",
    pastorName: "Pastor Damilola Ojo",
    pastorPhone: "+234 803 555 0145",
    whatsappNumber: "2348035550145",
    sundayServiceTime: "9:00 AM",
    midweekServiceTime: "Wed 6:00 PM (Young Adults Connect)",
    streamUrl: "https://www.youtube.com/embed/jfKfPfyJRdk",
    mapUrl: "https://maps.google.com/?q=Herbert+Macaulay+Way+Yaba+Lagos",
    latitude: 6.5095,
    longitude: 3.3711,
    isProvincialHq: false,
  },
  {
    id: 7,
    slug: "dominion-sanctuary-abuja",
    name: "Dominion Sanctuary (FCT Provincial HQ)",
    province: "FCT Province 12",
    zone: "Maitama / Wuse II Zone",
    area: "Wuse II Area",
    city: "Abuja",
    state: "FCT",
    address: "27 Aminu Kano Crescent, Wuse II, Abuja",
    pastorName: "Pastor Emmanuel Danjuma",
    pastorPhone: "+234 803 555 0146",
    whatsappNumber: "2348035550146",
    sundayServiceTime: "7:30 AM & 9:30 AM",
    midweekServiceTime: "Tue 6:00 PM · Thu 6:00 PM",
    streamUrl: "https://www.youtube.com/embed/jfKfPfyJRdk",
    mapUrl: "https://maps.google.com/?q=Aminu+Kano+Crescent+Wuse+II+Abuja",
    latitude: 9.0765,
    longitude: 7.4793,
    isProvincialHq: true,
  },
  {
    id: 8,
    slug: "cornerstone-gwarinpa",
    name: "Cornerstone Family Parish",
    province: "FCT Province 12",
    zone: "Gwarinpa / Kubwa Zone",
    area: "Gwarinpa 3rd Avenue Area",
    city: "Abuja",
    state: "FCT",
    address: "112 3rd Avenue, Gwarinpa Estate, Abuja",
    pastorName: "Pastor Grace Musa",
    pastorPhone: "+234 803 555 0147",
    whatsappNumber: "2348035550147",
    sundayServiceTime: "8:00 AM",
    midweekServiceTime: "Tue 6:00 PM · Thu 6:00 PM",
    streamUrl: null,
    mapUrl: "https://maps.google.com/?q=3rd+Avenue+Gwarinpa+Abuja",
    latitude: 9.1092,
    longitude: 7.4042,
    isProvincialHq: false,
  },
  {
    id: 9,
    slug: "praise-tabernacle-ph",
    name: "Praise Tabernacle Parish",
    province: "Rivers Province 5",
    zone: "New GRA / Olu Obasanjo Zone",
    area: "New GRA Area",
    city: "Port Harcourt",
    state: "Rivers",
    address: "8 Tombia Extension, New GRA, Port Harcourt",
    pastorName: "Pastor Tamuno Briggs",
    pastorPhone: "+234 803 555 0148",
    whatsappNumber: "2348035550148",
    sundayServiceTime: "7:30 AM & 9:30 AM",
    midweekServiceTime: "Tue 5:30 PM · Thu 5:30 PM",
    streamUrl: null,
    mapUrl: "https://maps.google.com/?q=Tombia+Extension+New+GRA+Port+Harcourt",
    latitude: 4.8242,
    longitude: 7.0036,
    isProvincialHq: true,
  },
];

export const DEMO_HOUSE_FELLOWSHIPS: HouseFellowshipRecord[] = [
  {
    id: 1,
    parishSlug: "grace-covenant-provincial-hq",
    parishName: "Grace Covenant Cathedral (Provincial HQ)",
    centerName: "Bethel Center (Admiralty North)",
    area: "Lekki Phase 1",
    address: "Plot 7, Fola Osibo Street, Lekki Phase 1, Lagos",
    hostName: "Deacon & Deaconess Okonkwo",
    leaderPhone: "+234 802 555 0181",
    meetingDay: "Sundays",
    meetingTime: "5:00 PM – 6:00 PM",
    latitude: 6.4492,
    longitude: 3.4749,
  },
  {
    id: 2,
    parishSlug: "grace-covenant-provincial-hq",
    parishName: "Grace Covenant Cathedral (Provincial HQ)",
    centerName: "Shiloh Center (Ikate Elegushi)",
    area: "Ikate / Lekki Right",
    address: "19 Kusenla Road, Ikate, Lekki, Lagos",
    hostName: "Bro. Seyi & Sis. Nike Williams",
    leaderPhone: "+234 802 555 0182",
    meetingDay: "Sundays",
    meetingTime: "5:00 PM – 6:00 PM",
    latitude: 6.4398,
    longitude: 3.4926,
  },
  {
    id: 3,
    parishSlug: "kings-court-vi-parish",
    parishName: "King's Court Parish",
    centerName: "Goshen Center (1004 / VI)",
    area: "Victoria Island",
    address: "Block C4, 1004 Estate, Victoria Island, Lagos",
    hostName: "Elder Kolawole & Sis. Bimpe",
    leaderPhone: "+234 802 555 0183",
    meetingDay: "Sundays",
    meetingTime: "5:00 PM – 6:00 PM",
    latitude: 6.4352,
    longitude: 3.4314,
  },
  {
    id: 4,
    parishSlug: "covenant-peace-ajah",
    parishName: "Covenant of Peace Parish",
    centerName: "Rehoboth Center (Chevron Drive)",
    area: "Chevron / Ajah",
    address: "42 Chevron Drive, Atlantic View Estate, Ajah, Lagos",
    hostName: "Pastor (Mrs.) Adaobi Eze",
    leaderPhone: "+234 802 555 0184",
    meetingDay: "Sundays",
    meetingTime: "5:00 PM – 6:00 PM",
    latitude: 6.4419,
    longitude: 3.5322,
  },
  {
    id: 5,
    parishSlug: "city-of-david-ikeja",
    parishName: "City of David Provincial HQ",
    centerName: "Mount Zion Center (Alausa)",
    area: "Ikeja / Alausa",
    address: "11 Obafemi Awolowo Way, Alausa, Ikeja, Lagos",
    hostName: "Deacon Tunde Fashola",
    leaderPhone: "+234 802 555 0185",
    meetingDay: "Sundays",
    meetingTime: "5:00 PM – 6:00 PM",
    latitude: 6.6122,
    longitude: 3.3563,
  },
  {
    id: 6,
    parishSlug: "new-dawn-yaba-youth",
    parishName: "New Dawn Youth & Young Adults Parish",
    centerName: "Campus & Young Pros Cell (Akoka)",
    area: "Yaba / Akoka",
    address: "16 St. Finbarr's Road, Akoka, Yaba, Lagos",
    hostName: "Bro. Victor & Sis. Tolu",
    leaderPhone: "+234 802 555 0186",
    meetingDay: "Sundays",
    meetingTime: "5:00 PM – 6:00 PM",
    latitude: 6.5244,
    longitude: 3.3894,
  },
  {
    id: 7,
    parishSlug: "dominion-sanctuary-abuja",
    parishName: "Dominion Sanctuary (FCT Provincial HQ)",
    centerName: "Peniel Center (Maitama)",
    area: "Maitama / Wuse II",
    address: "5 Nile Street, Maitama, Abuja",
    hostName: "Deaconess Hauwa Bello",
    leaderPhone: "+234 802 555 0187",
    meetingDay: "Sundays",
    meetingTime: "5:00 PM – 6:00 PM",
    latitude: 9.0867,
    longitude: 7.4951,
  },
  {
    id: 8,
    parishSlug: "praise-tabernacle-ph",
    parishName: "Praise Tabernacle Parish",
    centerName: "Elim Center (GRA Phase 2)",
    area: "New GRA",
    address: "12 Abacha Road, GRA Phase 2, Port Harcourt",
    hostName: "Elder Tamunotonye & Sis. Ibim",
    leaderPhone: "+234 802 555 0188",
    meetingDay: "Sundays",
    meetingTime: "5:00 PM – 6:00 PM",
    latitude: 4.8195,
    longitude: 7.0018,
  },
];
