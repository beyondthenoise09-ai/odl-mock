import { CategoryListingClient } from "@/components/CategoryListingClient";

export default function PracticeSetsPage() {
  return (
    <CategoryListingClient
      slug="chapter-wise-mcq"
      titleEn="Chapter-wise MCQ Practice"
      titleOd="ଅଧ୍ୟାୟଭିତ୍ତିକ MCQ ଅଭ୍ୟାସ"
      includeQuizzes
    />
  );
}
