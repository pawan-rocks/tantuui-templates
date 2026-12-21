import { Link, useNavigate } from "react-router-dom";
import { Button } from "@tantuui/react";
import { EmptyState } from "../../components/common/EmptyState";
import { PageHeader } from "../../components/common/PageHeader";
import { ProductGridSkeleton, Skeleton } from "../../components/common/Skeleton";

export function NotFoundPage() {
  return (
    <EmptyState icon="search" title="404 · Page not found" text="The page you are looking for does not exist or has been moved." action={<Link to="/"><Button intent="primary">Go to Home</Button></Link>} />
  );
}

export function ServerErrorPage() {
  const navigate = useNavigate();
  return (
    <EmptyState tone="danger" icon="alert" title="500 · Something went wrong" text="We hit an unexpected problem. Please try again in a moment." action={<div className="step-actions step-actions--center"><Button intent="primary" onClick={() => navigate(0)}>Try again</Button><Link to="/"><Button variant="outline">Go to Home</Button></Link></div>} />
  );
}

export function EmptyStatePage() {
  return (
    <>
      <PageHeader title="Empty State" description="Reusable pattern for lists with nothing to show." crumbs={[{ label: "Home", to: "/" }, { label: "Empty state" }]} />
      <EmptyState icon="package" title="Nothing here yet" text="When there is something to show, it will appear here." action={<Link to="/products"><Button intent="primary">Browse products</Button></Link>} />
    </>
  );
}

export function LoadingStatePage() {
  return (
    <>
      <PageHeader title="Loading State" description="Skeleton placeholders keep the layout stable while data loads." crumbs={[{ label: "Home", to: "/" }, { label: "Loading state" }]} />
      <div className="stack" aria-busy="true">
        <Skeleton height="12rem" />
        <Skeleton width="40%" height="1.5rem" />
        <ProductGridSkeleton count={4} />
      </div>
    </>
  );
}
