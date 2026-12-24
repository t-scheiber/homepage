// Fictional HR records. The form receives a device allowance, never a pay grade.
export type Joiner = {
  name: string;
  department: string;
  role: string;
  allowance: "team" | "standard" | "manager" | "role";
  remote: boolean;
};

export const joiners: Joiner[] = [
  {
    name: "Alex",
    department: "Engineering",
    role: "Developer",
    allowance: "team",
    remote: true,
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
    role: "Team lead",
    allowance: "manager",
    remote: false,
  },
  {
    name: "Mia",
    department: "Operations",
    role: "Senior specialist",
    allowance: "role",
    remote: true,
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
    manager: `${name} manages direct reports, so both laptop options are available.`,
    role: `${name} can choose either laptop based on the seniority of the role.`,
  };
  return {
    eligible: allowance !== "standard",
    reason: reason[allowance],
    delivery: person.remote
      ? `${name} starts remotely, so IT needs a delivery address.`
      : `${name} starts in person. Collect the laptop and charger at the IT office on day one and ask for any extras there.`,
  };
}

// A small sample of the carrier's postcode directory. No real lookup.
export const carrierCities: Record<string, string> = {
  "1010": "Wien",
  "1020": "Wien",
  "5760": "Saalfelden",
  "8010": "Graz",
};
