// No sample credentials. Preview never serves API traffic or runs in production.
export const preview =
  process.env.NODE_ENV === "development" && !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
