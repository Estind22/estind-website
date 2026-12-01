import { absoluteUrl, DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/seo";

export const metadata = {
  title: "Post Property Online | List Flats, Homes & Commercial Spaces",
  description:
    "Post your residential or commercial property for sale or rent on Estind. Reach verified buyers and tenants across Noida & NCR quickly.",
  keywords: [
    "Post Property Online",
    "List Property Noida",
    "Sell Flat Noida",
    "Rent Out Property NCR",
  ],
  alternates: {
    canonical: "/post-property",
  },
  openGraph: {
    title: "Post Property Online | List Your Home or Commercial Space - Estind",
    description:
      "List your flat, builder floor, villa, plot, or office space on Estind and connect with verified buyers and tenants.",
    url: absoluteUrl("/post-property"),
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "Post Property on Estind" }],
  },
};

export default function PostPropertyLayout({ children }) {
  return children;
}
