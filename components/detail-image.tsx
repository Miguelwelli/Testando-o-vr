"use client";

import { useState } from "react";
import { CATEGORY_META, type CatalogItem } from "@/lib/types";

export function DetailImage({ item }: { item: CatalogItem }) {
  const [src, setSrc] = useState(item.coverImage || CATEGORY_META[item.category].cover);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="detail-cover-image" src={src} alt={`Capa de ${item.title}`} onError={() => setSrc(CATEGORY_META[item.category].cover)} />
  );
}
