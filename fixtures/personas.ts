/**
 * Synthetic UK personas for tests that fill out forms (e.g. /refer).
 *
 * NOTE: These are entirely fictional. Names, addresses, NHS numbers, and
 * phone numbers are constructed to be obviously fake (postcodes are real
 * UK postcode formats but addresses are placeholders). Do NOT use these
 * for any real account creation outside the test environment.
 *
 * Where Passmark's `{{run.*}}` and `{{global.*}}` placeholders are
 * preferable (random email per run, etc.), prefer those over hard-coded
 * values. These personas are for fields where realism matters for the
 * AI's understanding of context.
 */

export interface UkPersona {
  fullName: string;
  dob: string; // YYYY-MM-DD
  email: string; // typically overridden with {{run.dynamicEmail}}
  phone: string;
  nhsNumber?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postcode: string;
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
}

export const personas = {
  /** Standard happy-path persona — London-based, all required fields. */
  londonStandard: {
    fullName: "Test User One",
    dob: "1990-06-15",
    email: "passmark-test+london@example.com",
    phone: "+44 7700 900001",
    nhsNumber: "9434765919", // valid NHS check-digit format, NOT a real number
    addressLine1: "1 Test Street",
    addressLine2: "Flat 2",
    city: "London",
    postcode: "SW1A 1AA",
    emergencyContact: {
      name: "Test Contact One",
      phone: "+44 7700 900002",
      relationship: "Friend",
    },
  } satisfies UkPersona,

  /** Edge persona — minimum required fields only, no optional values. */
  minimumFields: {
    fullName: "Min Required",
    dob: "1985-01-01",
    email: "passmark-test+minimum@example.com",
    phone: "+44 7700 900003",
    addressLine1: "1 Minimum Road",
    city: "Manchester",
    postcode: "M1 1AA",
    emergencyContact: {
      name: "Min Contact",
      phone: "+44 7700 900004",
      relationship: "Sibling",
    },
  } satisfies UkPersona,

  /** Edge persona — name with non-Latin characters to test i18n. */
  unicodeName: {
    fullName: "Tëst Üser María",
    dob: "1992-12-31",
    email: "passmark-test+unicode@example.com",
    phone: "+44 7700 900005",
    addressLine1: "1 Unicode Avenue",
    city: "Edinburgh",
    postcode: "EH1 1YZ",
    emergencyContact: {
      name: "Test Émergency",
      phone: "+44 7700 900006",
      relationship: "Partner",
    },
  } satisfies UkPersona,
} as const;

export type PersonaKey = keyof typeof personas;
