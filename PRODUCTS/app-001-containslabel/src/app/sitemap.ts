import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/ny-allergen-labeling-law", "/privacy", "/terms"].map((path) => ({ url: `${siteUrl}${path}` }));
}
