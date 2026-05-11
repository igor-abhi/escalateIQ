export const formatCurrency = (amount, currency = "INR") => {
  if (currency === "INR") {
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`
    return `₹${amount}`
  }
  if (currency === "USD") return `$${amount >= 1000 ? (amount / 1000).toFixed(0) + "K" : amount}`
  if (currency === "GBP") return `£${amount >= 1000 ? (amount / 1000).toFixed(0) + "K" : amount}`
  return `${amount}`
}

export const formatCurrencyFull = (amount, currency = "INR") => {
  if (currency === "INR") return `₹${amount.toLocaleString("en-IN")}`
  if (currency === "USD") return `$${amount.toLocaleString("en-US")}`
  if (currency === "GBP") return `£${amount.toLocaleString("en-GB")}`
  return `${amount}`
}

export const getRiskColor = (level) => ({
  CRITICAL: "#FF4444",
  HIGH: "#F97316",
  MEDIUM: "#F59E0B",
  LOW: "#8B5CF6"
}[level] || "#8B8A99")

export const getScoreColor = (score) => {
  if (score >= 80) return "#FF4444"
  if (score >= 60) return "#F97316"
  if (score >= 35) return "#F59E0B"
  return "#8B5CF6"
}

export const getSLAColor = (status) => ({
  ON_TRACK: "#8B5CF6",
  WARNING: "#F59E0B",
  BREACHED: "#FF4444",
  CRITICAL: "#FF4444"
}[status] || "#8B8A99")

export const getSettlementGap = (claimed, offered) => {
  if (!claimed || !offered) return 0
  return Math.round(((claimed - offered) / claimed) * 100)
}

export const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric"
  })
}
