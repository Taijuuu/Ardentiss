import type { DocumentType, Template } from "@/lib/model";
import { skeletons } from "./skeletons";
import { overrides } from "./overrides";

export function buildTemplate(dt: DocumentType): Template {
  const override = overrides[dt.id];
  if (override) return override;
  return skeletons[dt.type];
}
