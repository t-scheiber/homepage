// Fictional HR records. The form receives a device allowance, never a pay grade.
export type Joiner = {
  name: string;
  department: string;
  role: string;
  allowance: "team" | "standard" | "design" | "role";
} & ({ remote: true; destination: Destination } | { remote: false });

export const joiners: Joiner[] = [
  {
    name: "Alex",
    department: "Engineering",
    role: "Developer",
    allowance: "team",
    remote: true,
    destination: "AT",
  },
  {
    name: "Nina",
    department: "Finance",
    role: "Analyst",
    allowance: "standard",
    remote: false,
  },
  {
    name: "Sam",
    department: "Sales",
    role: "Presentation designer",
    allowance: "design",
    remote: false,
  },
  {
    name: "Mia",
    department: "Operations",
    role: "Video editor",
    allowance: "role",
    remote: true,
    destination: "CH",
  },
];

export type Laptop = "Lenovo" | "MacBook";
export type Layout = "German" | "English";
export const accessories = [
  "Mouse",
  "External keyboard",
  "USB hub",
  "Monitor",
] as const;
export type Accessory = (typeof accessories)[number];
export type Equipment = {
  laptop: Laptop;
  layout: Layout;
  externalLayout: Layout;
  extras: Accessory[];
};
export const standardKit: Equipment = {
  laptop: "Lenovo",
  layout: "German",
  externalLayout: "German",
  extras: [],
};

export function describeKit(kit: Equipment) {
  return [
    `${kit.laptop} (${kit.layout} keyboard)`,
    "Charger",
    ...kit.extras.map((item) =>
      item === "External keyboard" ? `${item} (${kit.externalLayout})` : item,
    ),
  ];
}

export function laptopDecision(person: Joiner) {
  const { name, allowance } = person;
  const reason = {
    team: `${name} works in Engineering, where this sample team uses both laptops.`,
    standard: `${name} gets a Lenovo, the standard laptop for this role.`,
    design: `${name} prepares presentations for both platforms and can choose either laptop.`,
    role: `${name} edits video with tools that run on both laptops, so either model works.`,
  };
  return {
    eligible: allowance !== "standard",
    reason: reason[allowance],
    delivery: person.remote
      ? `${name} starts remotely in ${destinations[person.destination].name}, so IT needs a delivery address.`
      : `${name} starts in person. Collect the laptop and charger at the IT office on day one and ask for any extras there.`,
  };
}

// Fictional shipments from Austria. Both lookups run entirely in the browser.
export type Destination = "AT" | "CH";
export const destinations: Record<
  Destination,
  {
    name: string;
    postcode: string;
    cities: Record<string, string>;
  }
> = {
  AT: {
    name: "Austria",
    postcode: "1020",
    cities: {
      "1010": "Wien",
      "1020": "Wien",
      "5760": "Saalfelden",
      "8010": "Graz",
    },
  },
  CH: {
    name: "Switzerland",
    postcode: "8001",
    cities: {
      "8001": "Zürich",
      "4051": "Basel",
      "1201": "Genève",
    },
  },
};

export function cityFor(country: Destination, code: string) {
  return /^\d{4}$/.test(code.trim())
    ? destinations[country].cities[code.trim()]
    : undefined;
}
