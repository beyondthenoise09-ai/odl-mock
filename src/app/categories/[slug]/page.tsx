import { CategoryListingClient } from "@/components/CategoryListingClient";

export default function DynamicCategoryPage({ params }: { params: { slug: string } }) {
  const title = params.slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  return <CategoryListingClient slug={params.slug} titleEn={title} titleOd={title} includeQuizzes />;
}
