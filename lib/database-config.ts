const LOCAL_TRIPSYNC_MONGODB_PATTERN =
  /^mongodb:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::27017)?\/tripsync(?:[/?].*)?$/i;

export function hasConfiguredDatabase() {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    return false;
  }

  if (process.env.NODE_ENV === "production" && LOCAL_TRIPSYNC_MONGODB_PATTERN.test(uri)) {
    return false;
  }

  return true;
}
