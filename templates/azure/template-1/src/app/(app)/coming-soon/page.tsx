import { Header } from "@/shared/layout/Header";
import { StatusPage } from "@/shared/components/StatusPage";

export default function ComingSoonPage() {
  return (
    <>
      <Header title="Coming soon" subtitle="This feature is in progress" />
      <StatusPage
        icon="construction"
        eyebrow="In progress"
        title="This page will be added soon"
        description="We're working on it. Check back shortly."
      />
    </>
  );
}
