export type HeaderVariant =
  | "classic-split"
  | "centered-logo"
  | "transparent-hero"
  | "minimal-drawer"
  | "topbar-mega";

export type MenuStyle =
  | "inline-pills"
  | "underline-minimal"
  | "dropdown-panels"
  | "sidebar-toggle";

export type SidebarVariant =
  | "none"
  | "left-rail"
  | "right-quicklinks"
  | "floating-drawer";

export type FooterVariant =
  | "multi-column"
  | "minimal-centered"
  | "split-map-newsletter"
  | "dark-editorial";

export type FontPairing =
  | "serif-classic"
  | "modern-sans"
  | "editorial-mix"
  | "bold-contemporary"
  | "minimal-clean";

export type RadiusScale = "none" | "sm" | "md" | "lg" | "full";
export type DensityScale = "compact" | "balanced" | "spacious";

export interface HeroSlide {
  eyebrow?: string;
  headline: string;
  subheadline: string;
  videoUrl?: string;
  posterUrl?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
}

export type SectionConfig =
  | {
      id: string;
      type: "hero";
      variant: "split-media" | "full-bleed-video" | "editorial-centered" | "sermon-spotlight";
      enabled: boolean;
      eyebrow?: string;
      headline: string;
      subheadline: string;
      primaryCta: { label: string; href: string };
      secondaryCta?: { label: string; href: string };
      mediaUrl?: string;
      slides?: HeroSlide[];
      tickerItems?: string[];
    }
  | {
      id: string;
      type: "services";
      variant: "cards-grid" | "timeline-list" | "compact-banner";
      enabled: boolean;
      title: string;
      subtitle?: string;
      spotlightVideoUrl?: string;
      spotlightPosterUrl?: string;
    }
  | {
      id: string;
      type: "sermons";
      variant: "video-grid" | "featured-playlist" | "minimal-cards";
      enabled: boolean;
      title: string;
      subtitle?: string;
      maxItems?: number;
    }
  | {
      id: string;
      type: "messages";
      variant: "editorial-cards" | "announcement-feed" | "devotional-split";
      enabled: boolean;
      title: string;
      subtitle?: string;
      maxItems?: number;
    }
  | {
      id: string;
      type: "gallery";
      variant: "masonry-grid" | "carousel-strip" | "album-cards";
      enabled: boolean;
      title: string;
      subtitle?: string;
      maxItems?: number;
    }
  | {
      id: string;
      type: "giving";
      variant: "dual-paystack-bank" | "cards-tabs" | "compact-cta";
      enabled: boolean;
      title: string;
      subtitle?: string;
      scriptureQuote?: string;
    }
  | {
      id: string;
      type: "pastor";
      variant: "portrait-bio" | "quote-banner";
      enabled: boolean;
      title: string;
      pastorName: string;
      pastorRole: string;
      bio: string;
      quote?: string;
      imageUrl?: string;
      highlights?: { value: string; label: string }[];
    }
  | {
      id: string;
      type: "quickTiles";
      variant: "photo-tiles" | "glass-grid";
      enabled: boolean;
      title?: string;
      tiles: {
        label: string;
        subtitle: string;
        href: string;
        imageUrl?: string;
      }[];
    }
  | {
      id: string;
      type: "contact";
      variant: "split-form-info" | "minimal-cards";
      enabled: boolean;
      title: string;
      subtitle?: string;
    };

export interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string; description?: string }[];
}

export interface ChurchConfig {
  identity: {
    name: string;
    shortName: string;
    tagline: string;
    denomination: string;
    description: string;
    logoText: string;
    logoUrl?: string;
    address: string;
    cityCountry: string;
    phone: string;
    email: string;
    livestreamUrl?: string;
    socials: {
      youtube?: string;
      instagram?: string;
      facebook?: string;
      x?: string;
    };
    copyrightName: string;
  };
  theme: {
    palette: {
      primary: string;
      primaryForeground: string;
      secondary: string;
      accent: string;
      background: string;
      surface: string;
      foreground: string;
      muted: string;
      border: string;
    };
    fontPairing: FontPairing;
    radius: RadiusScale;
    density: DensityScale;
    darkHeader?: boolean;
  };
  layout: {
    headerVariant: HeaderVariant;
    menuStyle: MenuStyle;
    sidebarVariant: SidebarVariant;
    footerVariant: FooterVariant;
    mobileBottomNav?: boolean;
    announcementBar?: {
      enabled: boolean;
      text: string;
      linkLabel?: string;
      linkHref?: string;
    };
  };
  navigation: {
    items: NavItem[];
    primaryCta: { label: string; href: string };
    secondaryCta?: { label: string; href: string };
  };
  sidebar: {
    title: string;
    quickLinks: { label: string; href: string; badge?: string }[];
    prayerLine?: string;
    officeHours?: string;
  };
  paystack: {
    currency: "NGN" | "GHS" | "ZAR" | "KES" | "USD";
    currencySymbol: string;
    categories: string[];
    suggestedAmounts: number[];
  };
  pages: {
    about: { eyebrow: string; title: string; subtitle?: string };
    sermons: { title: string; subtitle: string; variant: "video-grid" | "featured-playlist" | "minimal-cards" };
    messages: { title: string; subtitle: string; variant: "editorial-cards" | "announcement-feed" | "devotional-split" };
    events: { title: string; subtitle: string; variant: "cards-grid" | "timeline-list" | "compact-banner" };
    gallery: { title: string; subtitle: string; variant: "masonry-grid" | "carousel-strip" | "album-cards" };
    give: { title: string; subtitle: string; scriptureQuote: string; variant: "dual-paystack-bank" | "cards-tabs" | "compact-cta" };
    visit: {
      eyebrow: string;
      title: string;
      subtitle: string;
      heroImageUrl?: string;
      serviceOptions?: string[];
      parkingInfo?: string;
      mapEmbedUrl?: string;
      expectations: { title: string; description: string }[];
      faqs?: { question: string; answer: string }[];
    };
    live: {
      title: string;
      subtitle: string;
      embedUrl?: string;
    };
    ministries: {
      title: string;
      subtitle: string;
      items: { name: string; schedule: string; description: string; imageUrl?: string }[];
    };
    prayer: {
      title: string;
      subtitle: string;
      testimonies: { name: string; roleOrCity: string; quote: string }[];
    };
    contact: {
      title: string;
      subtitle: string;
    };
  };
  homeSections: SectionConfig[];
}

/**
 * ============================================================================
 * MASTER CHURCH CONFIGURATION
 * Customize this single file (following CUSTOMIZATION_GUIDE.md) to transform
 * the entire look, layout, navigation, typography, colors, and content flow
 * for any church in minutes.
 * ============================================================================
 */
export const churchConfig: ChurchConfig = {
  identity: {
    name: "Redeem Christian Church of GOD (R.C.C.G)",
    shortName: "R.C.C.G",
    tagline: "Loving God. Serving People. Transforming Cities.",
    denomination: "Redeemed Christian Church of God",
    description:
      "A welcoming, Christ-centered community committed to biblical teaching, heartfelt worship, and practical love in our city.",
    logoText: "R.C.C.G",
    logoUrl: "/images/rccg-logo.png",
    address: "42 Kingdom Way, Victoria Island",
    cityCountry: "Lagos, Nigeria",
    phone: "+234 800 555 0199",
    email: "hello@gracecovenant.org",
    livestreamUrl: "https://youtube.com/@gracecovenant",
    socials: {
      youtube: "https://youtube.com",
      instagram: "https://instagram.com",
      facebook: "https://facebook.com",
    },
    copyrightName: "Redeem Christian Church of GOD (R.C.C.G)",
  },
  theme: {
    palette: {
      primary: "#1e3a5f",
      primaryForeground: "#ffffff",
      secondary: "#f3f0ea",
      accent: "#c88a2e",
      background: "#fcfbf9",
      surface: "#ffffff",
      foreground: "#14181f",
      muted: "#5c6470",
      border: "#e5e0d8",
    },
    fontPairing: "editorial-mix",
    radius: "md",
    density: "balanced",
    darkHeader: false,
  },
  layout: {
    headerVariant: "classic-split",
    menuStyle: "underline-minimal",
    sidebarVariant: "left-rail",
    footerVariant: "dark-editorial",
    mobileBottomNav: true,
    announcementBar: {
      enabled: true,
      text: "Sundays 8:00 & 10:30 AM • Live & In-Person",
      linkLabel: "Plan a Visit",
      linkHref: "/visit",
    },
  },
  navigation: {
    items: [
      { label: "Home", href: "/" },
      {
        label: "New Here",
        href: "/visit",
        children: [
          { label: "Plan Your Visit", href: "/visit", description: "Service times & first-visit RSVP" },
          { label: "Directions & Parking", href: "/visit#live-map", description: "Campus map & guest parking" },
          { label: "Join a Life Group", href: "/ministries", description: "Connect in our community forum" },
        ],
      },
      {
        label: "About",
        href: "/about",
        children: [
          { label: "Our Story & Beliefs", href: "/about", description: "Who we are & what we believe" },
          { label: "Ministries & Groups", href: "/ministries", description: "Find your place to belong" },
          { label: "Leadership", href: "/#pastor", description: "Meet our pastors & elders" },
        ],
      },
      {
        label: "Sermons",
        href: "/sermons",
        children: [
          { label: "Sermon Library", href: "/sermons", description: "Watch & listen to messages" },
          { label: "Watch Live Stream", href: "/live", description: "Join our live worship stream" },
          { label: "Pastoral Messages", href: "/messages", description: "Devotionals & announcements" },
        ],
      },
      {
        label: "Parishes",
        href: "/parishes",
        children: [
          { label: "Parish Finder", href: "/parishes", description: "Search by Province, Zone & Area" },
          { label: "House Fellowships", href: "/parishes?tab=cells", description: "Find a Sunday Home Cell near you" },
        ],
      },
      {
        label: "Events",
        href: "/events",
        children: [
          { label: "Upcoming Events", href: "/events", description: "Special services & gatherings" },
          { label: "Photo & Video Gallery", href: "/gallery", description: "Captured church moments" },
          { label: "Service Schedule", href: "/#services", description: "Sunday & midweek times" },
        ],
      },
      { label: "Prayer", href: "/prayer" },
      {
        label: "Contact",
        href: "/contact",
        children: [
          { label: "Contact Church Office", href: "/contact", description: "Reach our pastoral & admin team" },
          { label: "Platform Feedback", href: "/feedback", description: "Report an issue, suggest ideas, or ask" },
        ],
      },
    ],
    primaryCta: { label: "Give Online", href: "/give" },
    secondaryCta: { label: "Watch Live", href: "/live" },
  },
  sidebar: {
    title: "Church Quick Hub",
    quickLinks: [
      { label: "Plan a Visit", href: "/visit" },
      { label: "Parish Finder", href: "/parishes" },
      { label: "Home Cells (Fellowships)", href: "/parishes?tab=cells" },
      { label: "Watch Live", href: "/live", badge: "Live" },
      { label: "Latest Sermons", href: "/sermons" },
      { label: "Ministries & Groups", href: "/ministries" },
      { label: "Prayer & Testimonies", href: "/prayer" },
      { label: "Tithes & Offerings", href: "/give" },
      { label: "Feedback & Ideas", href: "/feedback" },
      { label: "Contact & Map", href: "/contact" },
    ],
    prayerLine: "+234 800 555 0199",
    officeHours: "Tue – Fri: 9:00 AM – 4:00 PM",
  },
  paystack: {
    currency: "NGN",
    currencySymbol: "₦",
    categories: ["Tithe", "Sunday Offering", "Thanksgiving", "Building Project", "Missions & Welfare"],
    suggestedAmounts: [2000, 5000, 10000, 25000, 50000],
  },
  pages: {
    about: {
      eyebrow: "Who We Are",
      title: "Grace Covenant Chapel",
      subtitle: "A Christ-centered family committed to Scripture, worship, and love.",
    },
    sermons: {
      title: "Sermons & Video Library",
      subtitle: "Watch, listen, and grow in God's Word.",
      variant: "video-grid",
    },
    messages: {
      title: "Pastoral Messages & Announcements",
      subtitle: "Devotionals, updates, and pastoral letters.",
      variant: "editorial-cards",
    },
    events: {
      title: "Church Services & Upcoming Events",
      subtitle: "Join us in person or online.",
      variant: "cards-grid",
    },
    gallery: {
      title: "Church Media Gallery",
      subtitle: "Photos and videos from our gatherings.",
      variant: "masonry-grid",
    },
    give: {
      title: "Tithes, Offerings & Kingdom Partnership",
      subtitle: "Every gift is securely processed online or via direct church bank transfer.",
      scriptureQuote:
        '"Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion, for God loves a cheerful giver." — 2 Corinthians 9:7',
      variant: "dual-paystack-bank",
    },
    visit: {
      eyebrow: "New Here?",
      title: "Plan Your Visit This Sunday",
      subtitle: "Everything you need to feel right at home on your first visit.",
      heroImageUrl: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1400&q=80",
      serviceOptions: [
        "Sunday First Celebration (8:00 AM)",
        "Sunday Family Worship (10:30 AM)",
        "Midweek Word & Prayer (Wed 6:00 PM)",
      ],
      parkingInfo: "Free on-site guest parking is reserved near the main entrance. Our parking attendants will guide you right in.",
      expectations: [
        {
          title: "Warm Welcome & Refreshments",
          description: "Our hospitality team will greet you at the door, help you find seating, and answer any questions.",
        },
        {
          title: "Safe, Fun Kids Church",
          description: "Age-appropriate Bible lessons, worship, and secure check-in for toddlers, kids, and teens.",
        },
        {
          title: "Practical Biblical Teaching",
          description: "Expect uplifting worship and a clear, encouraging message from Scripture you can apply all week.",
        },
        {
          title: "Come As You Are",
          description: "Whether you prefer traditional attire or casual wear, you are welcome here.",
        },
      ],
      faqs: [
        {
          question: "How long does a Sunday service last?",
          answer: "Our Sunday services last about 90 minutes, including uplifting worship, announcements, and a practical biblical message.",
        },
        {
          question: "What should I wear?",
          answer: "Come in whatever makes you comfortable! You will see everything from jeans and sneakers to traditional and business attire.",
        },
        {
          question: "How does Kids Church check-in work?",
          answer: "Arrive 10 minutes early at our Kids Welcome Desk. We use a secure parent-child matching tag system so you can worship with peace of mind.",
        },
        {
          question: "Will I be singled out as a visitor?",
          answer: "Never. We love honoring guests, and we'll never put you on the spot or ask you to stand up and give a speech.",
        },
      ],
    },
    live: {
      title: "Watch Live Worship & Word",
      subtitle: "Join our congregation online every Sunday at 8:00 AM & 10:30 AM.",
      embedUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    },
    ministries: {
      title: "Ministries & Life Groups",
      subtitle: "Connect, grow, and serve together in faith.",
      items: [
        {
          name: "NextGen Kids & Teens",
          schedule: "Sundays • 8:00 AM & 10:30 AM",
          description: "Raising a generation grounded in God's Word through creative, safe, and joyful classes.",
          imageUrl: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80",
        },
        {
          name: "Worship & Creative Arts",
          schedule: "Rehearsals • Thursdays 6:00 PM",
          description: "Choir, musicians, sound, and media teams leading our church into heartfelt worship.",
          imageUrl: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=800&q=80",
        },
        {
          name: "Men & Women Fellowships",
          schedule: "Monthly • First Saturdays",
          description: "Building strong marriages, godly character, mentorship, and lifelong friendships.",
          imageUrl: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=800&q=80",
        },
        {
          name: "City Care & Missions",
          schedule: "Bi-weekly • Saturdays 9:00 AM",
          description: "Serving families in need, hospital visits, food drives, and local community outreach.",
          imageUrl: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80",
        },
      ],
    },
    prayer: {
      title: "Prayer Wall & Testimonies",
      subtitle: "Share a prayer request or read testimonies.",
      testimonies: [
        {
          name: "Chinedu & Amaka O.",
          roleOrCity: "Members since 2022",
          quote: "From our very first Sunday, we felt like family. God restored peace in our home and our children love Kids Church.",
        },
        {
          name: "Toluwase A.",
          roleOrCity: "Young Adults Group",
          quote: "Joining a midweek life group changed my walk with God. I found genuine accountability, prayer partners, and purpose.",
        },
        {
          name: "Mrs. Beatrice K.",
          roleOrCity: "City Care Outreach",
          quote: "After the church prayed with me during a difficult health season, I experienced complete recovery and renewed strength.",
        },
      ],
    },
    contact: {
      title: "Contact & Church Office",
      subtitle: "Reach out to our pastoral office, plan a visit, or connect with a ministry leader.",
    },
  },
  homeSections: [
    {
      id: "hero",
      type: "hero",
      variant: "full-bleed-video",
      enabled: true,
      eyebrow: "Welcome Home",
      headline: "Encounter Grace. Grow in Faith. Impact Your World.",
      subheadline:
        "Join our vibrant church family every Sunday for worship, biblical teaching, and genuine community.",
      primaryCta: { label: "Plan Your Visit", href: "/visit" },
      secondaryCta: { label: "Watch Latest Sermon", href: "/sermons" },
      tickerItems: [
        "SUNDAY SERVICES: 8:00 AM & 10:30 AM",
        "MIDWEEK WORD & PRAYER: WEDNESDAYS 6:00 PM",
        "WATCH LIVE STREAM EVERY SUNDAY",
        "PRAYER & CARE LINE: +234 800 555 0199",
        "SECURE ONLINE GIVING & OFFERINGS",
      ],
      slides: [
        {
          eyebrow: "Welcome Home",
          headline: "Encounter Grace. Grow in Faith.",
          subheadline:
            "Join our vibrant church family every Sunday at 8:00 AM & 10:30 AM for worship and the Word.",
          posterUrl: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1400&q=80",
          primaryCta: { label: "Plan Your Visit", href: "/visit" },
          secondaryCta: { label: "Watch Live", href: "/live" },
        },
        {
          eyebrow: "Biblical Teaching",
          headline: "Rooted in Scripture. Built for Life.",
          subheadline:
            "Explore recent sermon series, midweek Bible study, and daily devotionals for your whole family.",
          posterUrl: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1400&q=80",
          primaryCta: { label: "Watch Sermons", href: "/sermons" },
          secondaryCta: { label: "Ministries", href: "/ministries" },
        },
        {
          eyebrow: "Kingdom Generosity",
          headline: "Serving Our City With Love.",
          subheadline:
            "Every gift and act of service helps us care for families, equip youth, and share the Gospel.",
          posterUrl: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1400&q=80",
          primaryCta: { label: "Give Online", href: "/give" },
          secondaryCta: { label: "Prayer & Care", href: "/prayer" },
        },
      ],
    },
    {
      id: "quick-tiles",
      type: "quickTiles",
      variant: "photo-tiles",
      enabled: true,
      tiles: [
        {
          label: "Worship",
          subtitle: "Sundays 8 & 10:30 AM",
          href: "/events",
          imageUrl: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=800&q=80",
        },
        {
          label: "Sermons",
          subtitle: "Watch & listen anytime",
          href: "/sermons",
          imageUrl: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=800&q=80",
        },
        {
          label: "Community",
          subtitle: "Life groups & ministries",
          href: "/ministries",
          imageUrl: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=800&q=80",
        },
        {
          label: "Give Online",
          subtitle: "Tithes & offerings",
          href: "/give",
          imageUrl: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80",
        },
      ],
    },
    {
      id: "services",
      type: "services",
      variant: "cards-grid",
      enabled: true,
      title: "Worship With Us",
      subtitle: "Weekly gatherings & upcoming special services for the whole family.",
      spotlightPosterUrl:
        "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1200&q=80",
    },
    {
      id: "sermons",
      type: "sermons",
      variant: "featured-playlist",
      enabled: true,
      title: "Recent Sermons & Media",
      subtitle: "Watch, listen, and grow in God's Word.",
      maxItems: 4,
    },
    {
      id: "pastor",
      type: "pastor",
      variant: "portrait-bio",
      enabled: true,
      title: "From Our Lead Pastor",
      pastorName: "Pastor David & Grace Adeyemi",
      pastorRole: "Senior Pastors",
      bio: "Serving our community for over 15 years with a passion to see families restored, leaders equipped, and the Gospel lived out with compassion and integrity.",
      quote: "The church is not a building we attend—it is a family we belong to and a light we carry into the city.",
      imageUrl: "https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=900&q=80",
      highlights: [
        { value: "15+", label: "Years of Ministry" },
        { value: "5", label: "Weekly Gatherings" },
        { value: "12+", label: "Life & Care Groups" },
      ],
    },
    {
      id: "messages",
      type: "messages",
      variant: "editorial-cards",
      enabled: true,
      title: "Pastoral Messages & Announcements",
      subtitle: "Devotionals, updates, and pastoral letters.",
      maxItems: 5,
    },
    {
      id: "gallery",
      type: "gallery",
      variant: "masonry-grid",
      enabled: true,
      title: "Life in Our Community",
      subtitle: "Moments of worship, fellowship, and outreach.",
      maxItems: 8,
    },
    {
      id: "giving",
      type: "giving",
      variant: "dual-paystack-bank",
      enabled: true,
      title: "Generosity & Giving",
      subtitle: "Partner with us to advance the Gospel and serve our community.",
      scriptureQuote: "\"Each of you should give what you have decided in your heart to give... for God loves a cheerful giver.\" — 2 Corinthians 9:7",
    },
    {
      id: "contact",
      type: "contact",
      variant: "split-form-info",
      enabled: true,
      title: "Connect & Prayer Requests",
      subtitle: "Reach our pastoral team anytime.",
    },
  ],
};
