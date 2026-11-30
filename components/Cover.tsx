import { photoFor } from "@/lib/photos";
import type { Item } from "@/lib/data";

/** Real photo when one fits the article (see lib/photos.ts), otherwise the given illustration. */
export function Cover({ item, fallback, eager }: { item: Item; fallback: React.ReactNode; eager?: boolean }) {
  const src = photoFor(item);
  if (!src) return <>{fallback}</>;
  return <img className="photo" src={src} alt="" loading={eager ? "eager" : "lazy"} decoding="async" />;
}
