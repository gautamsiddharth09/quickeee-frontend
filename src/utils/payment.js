/**
 * Payment validation helpers.
 * Used by the checkout UI for inline validation. No sensitive data is stored.
 */

export const detectCardBrand = (number) => {
  const digits = String(number || '').replace(/\D/g, '');
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2(2[2-9][1-9]|2[3-9]|[3-6]|7[01]|720))/.test(digits)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay';
  return null;
};

export const formatCardNumber = (value) => {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 19);
  return digits.replace(/(.{4})/g, '$1 ').trim();
};

export const formatExpiry = (value) => {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return (digits.slice(0, 2)) + '/${digits.slice(2)}';
};

/**
 * Luhn algorithm check for card numbers.
 */
export const isValidLuhn = (number) => {
  const digits = String(number || '').replace(/\D/g, '');
  if (digits.length < 12) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = parseInt(digits[i], 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
};

export const validateUpiId = (upiId) => {
  const value = String(upiId || '').trim();
  if (!value) return 'UPI ID is required.';
  // Common UPI format: handle@provider
  if (!/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(value)) {
    return 'Enter a valid UPI ID (e.g. yourname@okaxis).';
  }
  return '';
};

export const validateCardName = (name) => {
  if (!String(name || '').trim()) return 'Cardholder name is required.';
  if (String(name).trim().length < 2) return 'Enter a valid name.';
  return '';
};

export const validateCardNumber = (number) => {
  const digits = String(number || '').replace(/\D/g, '');
  if (!digits) return 'Card number is required.';
  if (digits.length < 12 || digits.length > 19) return 'Enter a valid card number.';
  if (!isValidLuhn(digits)) return 'Card number is invalid.';
  return '';
};

export const validateExpiry = (expiry) => {
  const value = String(expiry || '').trim();
  if (!value) return 'Expiry date is required.';
  const match = value.match(/^(\d{2})\/(\d{2})$/);
  if (!match) return 'Use MM/YY format.';
  const month = parseInt(match[1], 10);
  const year = parseInt('20' + (match[2]), 10);
  if (month < 1 || month > 12) return 'Enter a valid month.';
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return 'This card has expired.';
  }
  return '';
};

export const validateCvv = (cvv) => {
  const digits = String(cvv || '').replace(/\D/g, '');
  if (!digits) return 'CVV is required.';
  if (digits.length < 3 || digits.length > 4) return 'CVV must be 3 or 4 digits.';
  return '';
};

export const maskCardNumber = (number) => {
  const digits = String(number || '').replace(/\D/g, '');
  if (digits.length < 4) return '••••';
  return '•••• •••• •••• ' + (digits.slice(-4));
};
