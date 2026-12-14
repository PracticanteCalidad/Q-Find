import { PageContainer } from "@/components/templates/PageContainer";
import { PageHeader } from "@/components/molecules/PageHeader";
import { RouteCard } from "@/components/molecules/RouteCard";
import { getChildren, getNode } from "@/config/navigation";

/** Landing page that lists the subsections of a parent route as cards. */
export function SectionIndex({ parentHref }: { parentHref: string }) {
  const node = getNode(parentHref);
  const children = getChildren(parentHref);

  return (
    <PageContainer>
      <PageHeader title={node?.label ?? "Sección"} description={node?.description} />
      <div className="grid gap-3.5 sm:grid-cols-2">
        {children.map((route) => (
          <RouteCard key={route.href} route={route} />
        ))}
      </div>
    </PageContainer>
  );
}
