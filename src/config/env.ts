export const ENV = {
  apiBaseUrl: (
    process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.svasthix.com/api/v1"
  ).replace(/\/+$/, ""),
  cloudFrontUrl: (
    process.env.NEXT_PUBLIC_CLOUDFRONT_URL || "https://assets.svasthix.com"
  ).replace(/\/+$/, ""),
} as const;
