import type { ComponentType } from "react";
import type { TemplateId } from "lib/templates";
import type { TemplateLayoutProps } from "./shared";
import { OnyxLayout } from "./OnyxLayout";
import { RhyhornLayout } from "./RhyhornLayout";
import { AzurillLayout } from "./AzurillLayout";
import { GengarLayout } from "./GengarLayout";
import { InkLayout } from "./InkLayout";
import { HarvardLayout } from "./HarvardLayout";
import { PorygonLayout } from "./PorygonLayout";
import { LaprasLayout } from "./LaprasLayout";
import { DittoLayout } from "./DittoLayout";
import { LeafishLayout } from "./LeafishLayout";

export const TEMPLATE_LAYOUTS: Partial<
  Record<TemplateId, ComponentType<TemplateLayoutProps>>
> = {
  onyx: OnyxLayout,
  rhyhorn: RhyhornLayout,
  azurill: AzurillLayout,
  gengar: GengarLayout,
  ink: InkLayout,
  harvard: HarvardLayout,
  porygon: PorygonLayout,
  lapras: LaprasLayout,
  ditto: DittoLayout,
  leafish: LeafishLayout,
};
