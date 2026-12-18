import {ComponentTile} from "@/components/components-index/component-tile";
import {getRelatedComponentItems} from "@/lib/related-components";
import {cn} from "@/utils/cn";

interface RelatedComponentsProps {
  component: string;
  className?: string;
}

/** Related components. */
export async function RelatedComponents({className, component}: RelatedComponentsProps) {
  const {free: items} = await getRelatedComponentItems(component);

  if (items.length === 0) return null;

  return (
    <div
      className={cn(
        "not-prose grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {items.map((item) => (
        <ComponentTile key={item.name} item={item} />
      ))}
    </div>
  );
}
