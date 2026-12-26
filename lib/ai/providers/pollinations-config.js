export function getPollinationsApiKey() {
  return process.env.POLLINATIONS_API_KEY2 || process.env.POLLINATIONS_API_KEY1 || process.env.POLLINATIONS_API_KEY;
}

export function hasPollinationsApiKey() {
  return Boolean(getPollinationsApiKey());
}
