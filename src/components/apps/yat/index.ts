import type { YatAppId } from "@/types/iphone";
import { TearApp } from "./TearApp";
import { ZineApp } from "./ZineApp";
import { SceneApp } from "./SceneApp";

/**
 * Three trials of «هولبيرتونيات» on the same content and the same sheets. To drop one: delete
 * its file, its line here, its id in `YatAppId` and its label in `APP_META`.
 */
export const YAT_APPS: Record<YatAppId, () => React.JSX.Element> = {
  "yat-tear": TearApp,
  "yat-zine": ZineApp,
  "yat-scene": SceneApp,
};
export const YAT_IDS = Object.keys(YAT_APPS) as YatAppId[];
export const isYat = (id: string | null): id is YatAppId => id !== null && id in YAT_APPS;
