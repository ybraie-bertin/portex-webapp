export const IS_MOCK_ENABLED =
  process.env.REDIS_MOCK_ENABLED === "true"
    ? true
    : process.env.REDIS_MOCK_ENABLED === "false"
      ? false
      : false;
