// Branding used in the header, footer, emails and printed writing reports.
// Edit these values (and the colours in src/app/globals.css) to match lexiconeltc.com exactly.
export const BRAND = {
  name: "Lexicon",
  fullName: "Lexicon English Language Training Centre",
  shortName: "Lexicon ELTC",
  product: "IELTS Mock Platform",
  tagline: "Computer-delivered IELTS mock tests with instant results.",
  website: "https://lexiconeltc.com",
  websiteLabel: "lexiconeltc.com",
  phone: process.env.NEXT_PUBLIC_BRAND_PHONE ?? "",
  email: process.env.NEXT_PUBLIC_BRAND_EMAIL ?? "",
  address: process.env.NEXT_PUBLIC_BRAND_ADDRESS ?? "",
};
