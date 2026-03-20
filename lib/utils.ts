// ─── Currency ─────────────────────────────────────────────────────────────────

export function formatCurrency(amount: number): string {
  return (
    "₦" +
    amount.toLocaleString("en-NG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function formatCurrencyCompact(amount: number): string {
  if (amount >= 1_000_000) {
    return "₦" + (amount / 1_000_000).toFixed(1) + "M";
  }
  if (amount >= 1_000) {
    return "₦" + (amount / 1_000).toFixed(1) + "K";
  }
  return formatCurrency(amount);
}

// ─── Transaction ──────────────────────────────────────────────────────────────

export function generateRequestId(): string {
  const now = new Date();
  const pad = (n: number, len = 2) => String(n).padStart(len, "0");
  const datePart =
    String(now.getFullYear()) +
    pad(now.getMonth() + 1) +
    pad(now.getDate()) +
    pad(now.getHours()) +
    pad(now.getMinutes()) +
    pad(now.getSeconds());
  const random = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `${datePart}${random}`;
}

export function generatePaystackRef(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `PLT-${timestamp}-${random}`;
}

// ─── Date / Time ──────────────────────────────────────────────────────────────

export function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

// ─── Transaction Labels ───────────────────────────────────────────────────────

export function getTxLabel(type: string, network: string | null): string {
  switch (type) {
    case "airtime":
      return `${network ?? ""} Airtime`.trim();
    case "data":
      return `${network ?? ""} Data`.trim();
    case "wallet_fund":
      return "Wallet Funding";
    default:
      return "Transaction";
  }
}

export function getTxIcon(type: string): string {
  switch (type) {
    case "airtime":
      return "📞";
    case "data":
      return "📶";
    case "wallet_fund":
      return "💳";
    default:
      return "💸";
  }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case "delivered":
      return "#22C55E";
    case "failed":
      return "#EF4444";
    case "pending":
      return "#F59E0B";
    default:
      return "#6B7280";
  }
}

// ─── String ───────────────────────────────────────────────────────────────────

export function maskPhone(phone: string): string {
  if (phone.length < 7) return phone;
  return phone.substring(0, 4) + "****" + phone.substring(phone.length - 3);
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}
