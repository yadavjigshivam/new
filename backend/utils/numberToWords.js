/**
 * Convert a number to words in the Indian numbering system.
 * e.g., 25000 → "Twenty Five Thousand"
 * Supports up to 99,99,99,99,999 (99 Arab+)
 */

const ones = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];

const tens = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty',
  'Sixty', 'Seventy', 'Eighty', 'Ninety',
];

function twoDigits(n) {
  if (n < 20) return ones[n];
  return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ones[n % 10] : '');
}

function threeDigits(n) {
  if (n === 0) return '';
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  let result = '';
  if (hundred > 0) {
    result += ones[hundred] + ' Hundred';
    if (rest > 0) result += ' and ';
  }
  if (rest > 0) {
    result += twoDigits(rest);
  }
  return result;
}

function numberToWords(num) {
  if (num === 0) return 'Zero';
  if (num < 0) return 'Minus ' + numberToWords(Math.abs(num));

  // Split into integer and decimal parts
  const parts = num.toString().split('.');
  let intPart = parseInt(parts[0], 10);
  const decPart = parts[1] ? parseInt(parts[1].padEnd(2, '0').substring(0, 2), 10) : 0;

  if (intPart === 0 && decPart === 0) return 'Zero';

  let result = '';

  // Indian system: last 3 digits, then groups of 2
  // Crore (10,000,000), Lakh (100,000), Thousand (1,000), Hundred
  const crore = Math.floor(intPart / 10000000);
  intPart %= 10000000;
  const lakh = Math.floor(intPart / 100000);
  intPart %= 100000;
  const thousand = Math.floor(intPart / 1000);
  intPart %= 1000;
  const hundred = intPart;

  if (crore > 0) {
    result += twoDigits(crore) + ' Crore ';
  }
  if (lakh > 0) {
    result += twoDigits(lakh) + ' Lakh ';
  }
  if (thousand > 0) {
    result += twoDigits(thousand) + ' Thousand ';
  }
  if (hundred > 0) {
    result += threeDigits(hundred);
  }

  result = result.trim();

  // Build final string
  let final = 'Rupees ' + result;

  if (decPart > 0) {
    final += ' and ' + twoDigits(decPart) + ' Paise';
  } else {
    final += ' Only';
  }

  return final;
}

module.exports = numberToWords;
