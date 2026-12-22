import dns from "node:dns";
import net from "node:net";

/** True for loopback, private, link-local, CGNAT, multicast and other non-public addresses. */
export function isPrivateAddress(ip) {
    if (net.isIPv6(ip)) {
        const v = ip.toLowerCase();
        if (v.startsWith("::ffff:")) return isPrivateAddress(v.slice(7)); // IPv4-mapped
        return (
            v === "::" || v === "::1" ||
            v.startsWith("fc") || v.startsWith("fd") ||           // unique local
            /^fe[89ab]/.test(v) ||                                // link-local
            v.startsWith("ff")                                    // multicast
        );
    }
    const parts = ip.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    return (
        a === 0 || a === 10 || a === 127 ||
        (a === 100 && b >= 64 && b <= 127) ||  // carrier-grade NAT
        (a === 169 && b === 254) ||             // link-local / cloud metadata
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) ||
        (a === 198 && (b === 18 || b === 19)) ||
        a >= 224                                // multicast + reserved
    );
}

function assertPublicHost(hostname) {
    const host = hostname.replace(/^\[|\]$/g, "");
    if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal")) {
        throw new Error("Private or local addresses can't be audited.");
    }
    if (net.isIP(host) && isPrivateAddress(host)) {
        throw new Error("Private or local addresses can't be audited.");
    }
}

/** Validates a user-supplied URL: http(s) only, no local/private hosts. */
export function validateUrl(url) {
    if (!url || typeof url !== "string") {
        throw new Error("URL is required.");
    }

    let parsed;
    try {
        parsed = new URL(url);
    } catch {
        throw new Error("Invalid URL.");
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new Error("Only http and https URLs are supported.");
    }
    assertPublicHost(parsed.hostname);
    return parsed;
}

/** Checked on every redirect hop so a public page can't bounce us to an internal one. */
export function beforeRedirect(options) {
    assertPublicHost(options.hostname || "");
}

/**
 * DNS lookup that refuses private results. Used by the HTTP agents, so it also covers
 * redirects and hostnames that resolve to internal IPs (DNS rebinding).
 */
export function safeLookup(hostname, options, callback) {
    dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
        if (err) return callback(err);
        const list = Array.isArray(addresses) ? addresses : [{ address: addresses, family: options.family || 4 }];
        if (list.length === 0 || list.some((a) => isPrivateAddress(a.address))) {
            return callback(new Error("Private or local addresses can't be audited."));
        }
        if (options.all) return callback(null, list);
        callback(null, list[0].address, list[0].family);
    });
}
