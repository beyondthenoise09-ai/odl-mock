import { CategoryListingClient } from "@/components/CategoryListingClient";

export default function MockTestsPage() {
  return (
    <CategoryListingClient
      slug="mock-test"
      titleEn="Mock Tests"
      titleOd="ମକ୍ ଟେଷ୍ଟ"
      includeQuizzes
    />
  );
}
