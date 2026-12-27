import type { ComponentType } from "react";
import type { TemplateId } from "lib/templates";
import type { TemplateLayoutProps } from "./shared";
import { OnyxLayout } from "./OnyxLayout";
import { RhyhornLayout } from "./RhyhornLayout";
import { AzurillLayout } from "./AzurillLayout";
import { GengarLayout } from "./GengarLayout";
import { InkLayout } from "./InkLayout";
import { HarvardLayout } from "./HarvardLayout";

export const TEMPLATE_LAYOUTS: Partial<
  Record<TemplateId, ComponentType<TemplateLayoutProps>>
> = {
  onyx: OnyxLayout,
  rhyhorn: RhyhornLayout,
  azurill: AzurillLayout,
  gengar: GengarLayout,
  ink: InkLayout,
  harvard: HarvardLayout,
};
