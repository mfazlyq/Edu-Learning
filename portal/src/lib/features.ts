export interface FeatureFlags {
  enableToefl: boolean;
  enableExcelCourse: boolean;
  enableWebsiteService: boolean;
  enableWebSolutions: boolean;
  enableLmsServices: boolean;
  enableOnlineClasses: boolean;
}

export const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  enableToefl: true,
  enableExcelCourse: false,
  enableWebsiteService: false,
  enableWebSolutions: false,
  enableLmsServices: false,
  enableOnlineClasses: false,
};

export function resolveFeatureFlags(
  setting?: Partial<FeatureFlags> | null
): FeatureFlags {
  return {
    enableToefl: setting?.enableToefl ?? DEFAULT_FEATURE_FLAGS.enableToefl,
    enableExcelCourse:
      setting?.enableExcelCourse ?? DEFAULT_FEATURE_FLAGS.enableExcelCourse,
    enableWebsiteService:
      setting?.enableWebsiteService ?? DEFAULT_FEATURE_FLAGS.enableWebsiteService,
    enableWebSolutions:
      setting?.enableWebSolutions ?? DEFAULT_FEATURE_FLAGS.enableWebSolutions,
    enableLmsServices:
      setting?.enableLmsServices ?? DEFAULT_FEATURE_FLAGS.enableLmsServices,
    enableOnlineClasses:
      setting?.enableOnlineClasses ?? DEFAULT_FEATURE_FLAGS.enableOnlineClasses,
  };
}
