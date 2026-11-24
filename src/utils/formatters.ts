/**
 * Format a number into standard Indian Rupee format (e.g. ₹85,000)
 */
export function formatCurrency(amount: number): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '₹0';
  }
  
  const safeAmount = Math.max(0, Math.round(amount));
  
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safeAmount);
}

/**
 * Format raw number with Indian comma separators without currency symbol
 */
export function formatNumber(amount: number): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '0';
  }
  const safeAmount = Math.max(0, Math.round(amount));
  return new Intl.NumberFormat('en-IN').format(safeAmount);
}

/**
 * Pad numbers with leading zero for tech index display (01, 02, etc.)
 */
export function padZero(num: number): string {
  return num < 10 ? `0${num}` : `${num}`;
}

/**
 * Format ISO date (YYYY-MM-DD) into readable tech format
 */
export function formatDate(dateString: string): string {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    }).toUpperCase();
  } catch {
    return dateString;
  }
}
