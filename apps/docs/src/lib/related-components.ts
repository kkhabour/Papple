import "server-only";

import type {CatalogItem} from "@/lib/components-catalog";

import {getRelatedComponents} from "@/components-registry";
import {getFreeMedia} from "@/lib/components-catalog";

const MAX_RELATED = 3;

/** Up to three components related to `component`. */
export async function getRelatedComponentItems(component: string): Promise<{free: CatalogItem[]}> {
  const free = getRelatedComponents(component)
    .slice(0, MAX_RELATED)
    .map((info): CatalogItem => ({
      description: info.description,
      href: info.href,
      media: getFreeMedia("react", info.name, info.title),
      name: info.name,
      title: info.title,
    }));

  return {free};
}
