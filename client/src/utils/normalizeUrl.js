/** People type "example.com", so add the protocol when it is missing. */
export function normalizeUrl(input) {
  const value = input.trim();
  if (!value || /^[a-z][a-z\d+.-]*:\/\//i.test(value)) return value;
  return `https://${value}`;
}
