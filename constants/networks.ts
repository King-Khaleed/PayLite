export type NetworkKey = "mtn" | "airtel" | "glo" | "9mobile";

export const NETWORKS: Record<
  NetworkKey,
  {
    label: string;
    color: string;
    airtimeServiceID: string;
    dataServiceID: string;
  }
> = {
  mtn: {
    label: "MTN",
    color: "#FFCB00",
    airtimeServiceID: "mtn",
    dataServiceID: "mtn-data",
  },
  airtel: {
    label: "Airtel",
    color: "#FF0000",
    airtimeServiceID: "airtel",
    dataServiceID: "airtel-data",
  },
  glo: {
    label: "Glo",
    color: "#00AA00",
    airtimeServiceID: "glo",
    dataServiceID: "glo-data",
  },
  "9mobile": {
    label: "9mobile",
    color: "#00A859",
    airtimeServiceID: "etisalat",
    dataServiceID: "etisalat-data",
  },
};

// Prefix → network detection (no API needed)
const PREFIX_MAP: Record<string, NetworkKey> = {
  "0703": "mtn",
  "0706": "mtn",
  "0803": "mtn",
  "0806": "mtn",
  "0810": "mtn",
  "0813": "mtn",
  "0814": "mtn",
  "0816": "mtn",
  "0903": "mtn",
  "0906": "mtn",
  "0913": "mtn",
  "0916": "mtn",
  "0701": "airtel",
  "0708": "airtel",
  "0802": "airtel",
  "0808": "airtel",
  "0812": "airtel",
  "0902": "airtel",
  "0901": "airtel",
  "0904": "airtel",
  "0907": "airtel",
  "0912": "airtel",
  "0805": "glo",
  "0807": "glo",
  "0811": "glo",
  "0815": "glo",
  "0905": "glo",
  "0809": "9mobile",
  "0817": "9mobile",
  "0818": "9mobile",
  "0909": "9mobile",
  "0908": "9mobile",
};

export function detectNetwork(phone: string): NetworkKey | null {
  const cleaned = phone.replace(/\s+/g, "").replace(/^(\+234|234)/, "0");
  const prefix = cleaned.substring(0, 4);
  return PREFIX_MAP[prefix] ?? null;
}

export function formatPhone(phone: string): string {
  // Normalise to 080XXXXXXXX format
  return phone.replace(/\s+/g, "").replace(/^(\+234|234)/, "0");
}

export function isValidNigerianPhone(phone: string): boolean {
  const cleaned = formatPhone(phone);
  return /^0[789][01]\d{8}$/.test(cleaned);
}
