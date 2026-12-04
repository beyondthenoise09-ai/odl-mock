import type { MetadataRoute } from "next";
import { getEnv } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const { APP_URL } = getEnv();
  const routes = [
    "",
    "/classes",
    "/syllabus",
    "/books",
    "/mock-tests",
    "/practice-sets",
    "/sample-papers",
    "/pyq-bank",
    "/premium",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ];
  return routes.map((r) => ({
    url: `${APP_URL}${r}`,
    lastModified: new Date(),
  }));
}
