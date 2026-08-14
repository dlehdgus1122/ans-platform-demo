export const INDUSTRIES = [
  "Business & IT",
  "Manufacturing & Trades",
  "Construction",
  "Hospitality & Culinary",
  "Engineering",
  "Nursing & Healthcare",
] as const;

/** Card background image per industry (files in public/industries/). */
export const INDUSTRY_IMAGES: Record<string, string> = {
  "Business & IT": "/industries/business-it.jpg",
  "Manufacturing & Trades": "/industries/manufacturing-trades.jpg",
  Construction: "/industries/construction.jpg",
  "Hospitality & Culinary": "/industries/hospitality.jpg",
  Engineering: "/industries/engineering.jpg",
  "Nursing & Healthcare": "/industries/healthcare.jpg",
};

export const AU_STATES = ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"] as const;

export interface Employer {
  id: string;
  name: string;
  industry: string;
  state: string;
  city: string | null;
  sponsor: boolean;
  roles: string | null;
  description: string | null;
  website: string | null;
  created_at?: string;
}
