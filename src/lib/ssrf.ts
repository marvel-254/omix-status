import { URL } from "url";

const BLOCKED_HOSTNAMES = [
  "localhost",
  "127.0.0.1",
  "::1",
  "0.0.0.0",
];

const BLOCKED_CIDRS = [
  "10.0.0.0/8",
  "172.16.0.0/12",
  "192.168.0.0/16",
  "169.254.0.0/16", // link-local
  "127.0.0.0/8",
  "::1/128",
  "fc00::/7", // unique local
  "fe80::/10", // link-local
];

const CLOUD_METADATA_IPS = [
  "169.254.169.254", // AWS, GCP, Azure
  "169.254.169.255", // GCP
];

function ipToLong(ip: string): number {
  const parts = ip.split(".").map(Number);
  return (parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3];
}

function cidrContains(cidr: string, ip: string): boolean {
  const [rangeIp, bits] = cidr.split("/");
  const mask = ~((1 << (32 - parseInt(bits, 10))) - 1);
  return (ipToLong(ip) & mask) === (ipToLong(rangeIp) & mask);
}

export async function validateMonitoringUrl(url: string): Promise<{ valid: boolean; error?: string; resolvedUrl?: string }> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { valid: false, error: "Invalid URL format" };
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return { valid: false, error: "Only HTTP and HTTPS protocols are allowed" };
  }

  const hostname = parsed.hostname.toLowerCase();

  if (BLOCKED_HOSTNAMES.includes(hostname)) {
    return { valid: false, error: "Localhost addresses are not allowed" };
  }

  if (CLOUD_METADATA_IPS.includes(hostname)) {
    return { valid: false, error: "Cloud metadata endpoints are not allowed" };
  }

  try {
    const { Resolver } = await import("dns/promises");
    const resolver = new Resolver();
    const addresses = await resolver.resolve4(hostname);

    for (const address of addresses) {
      for (const cidr of BLOCKED_CIDRS) {
        if (cidrContains(cidr, address)) {
          return { valid: false, error: `Private IP address ${address} is not allowed` };
        }
      }
      if (CLOUD_METADATA_IPS.includes(address)) {
        return { valid: false, error: "Cloud metadata endpoints are not allowed" };
      }
    }
  } catch {
    return { valid: false, error: "Failed to resolve hostname" };
  }

  return { valid: true, resolvedUrl: url };
}
