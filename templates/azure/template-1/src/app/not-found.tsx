import { StatusPage } from "@/shared/components/StatusPage";

export default function NotFound() {
  return (
    <StatusPage
      icon="search_off"
      eyebrow="Error 404"
      title="Page not found"
      description="The page you are looking for doesn't exist or has been moved."
    />
  );
}
