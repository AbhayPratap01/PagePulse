import dns from "node:dns";
import net from "node:net";
import { InvalidRequestError } from "./errors.js";

const PRIVATE_MESSAGE = "Private or local addresses can't be audited.";

// Loopback, private, link-local (including cloud metadata), shared, test and reserved ranges.
const BLOCKED_RANGES = [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24],
  ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24],
  ["224.0.0.0", 3],
  // 64:ff9b::/96 and 2002::/16 can carry an IPv4 address inside an IPv6 one.
  ["::", 128], ["::1", 128], ["64:ff9b::", 96], ["100::", 64], ["2001:db8::", 32],
  ["2002::", 16], ["fc00::", 7], ["fe80::", 10], ["fec0::", 10], ["ff00::", 8],
];

const blockList = new net.BlockList();
for (const [address, prefix] of BLOCKED_RANGES) {
  blockList.addSubnet(address, prefix, net.isIPv6(address) ? "ipv6" : "ipv4");
}

export function isPrivateAddress(ip) {
  const version = net.isIP(ip);
  return version === 0 || blockList.check(ip, version === 6 ? "ipv6" : "ipv4");
}

/**
 * Decides which addresses the server may contact. Without it, anyone could use
 * PagePulse to reach private systems (server-side request forgery, SSRF).
 *
 * `allowLoopback` exists so that tests can use a local server. The app never sets it.
 */
export function createNetworkPolicy({ allowLoopback = false } = {}) {
  const isBlocked = (ip) =>
    isPrivateAddress(ip) && !(allowLoopback && (ip === "127.0.0.1" || ip === "::1"));

  /** Checks the address the user typed, and every redirect. */
  function checkUrl(input) {
    if (typeof input !== "string" || !input.trim()) {
      throw new InvalidRequestError("URL is required.");
    }

    let url;
    try {
      url = new URL(input.trim());
    } catch {
      throw new InvalidRequestError("Enter a valid URL, such as https://example.com.");
    }

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new InvalidRequestError("Only http and https URLs are supported.");
    }
    if (url.username || url.password) {
      throw new InvalidRequestError("URLs that contain a username or password aren't supported.");
    }
    // The URL parser leaves the port empty when it is the default (80 or 443).
    if (url.port && !allowLoopback) {
      throw new InvalidRequestError("Only the standard web ports are supported.");
    }

    const host = url.hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "");
    const isLocalName = host === "localhost" || /\.(localhost|internal|local)$/.test(host);

    if (isLocalName || (net.isIP(host) && isBlocked(host))) {
      throw new InvalidRequestError(PRIVATE_MESSAGE);
    }

    return url;
  }

  /**
   * Checks the IP address a name really resolves to, at the moment of connecting.
   * This stops public names that point to private addresses (DNS rebinding).
   */
  function lookup(hostname, options, callback) {
    dns.lookup(hostname, { ...options, all: true }, (error, addresses) => {
      if (error) return callback(error);
      if (addresses.length === 0 || addresses.some(({ address }) => isBlocked(address))) {
        return callback(new InvalidRequestError(PRIVATE_MESSAGE));
      }
      if (options.all) return callback(null, addresses);
      callback(null, addresses[0].address, addresses[0].family);
    });
  }

  return { checkUrl, lookup };
}
