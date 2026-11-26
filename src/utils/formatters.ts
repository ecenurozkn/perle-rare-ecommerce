export function formatPrice(amount: number): string {
  return (
    new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount) + ' TL'
  );
}

export function formatPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 4) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 4)} ${digits.slice(4)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9, 11)}`;
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7) return '05** *** ** **';
  const start = digits.slice(0, 4);
  const end = digits.slice(-2);
  return `${start} *** ** ${end}`;
}

export function isValidTurkishPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('05')) return true;
  if (digits.length === 10 && digits.startsWith('5')) return true;
  return false;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function formatOrderDate(isoDate: string): string {
  try {
    return new Date(isoDate).toLocaleString('tr-TR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoDate;
  }
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function detectCardBrand(cardNumber: string): 'VISA' | 'MASTERCARD' | 'TROY' | null {
  const digits = cardNumber.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('4')) return 'VISA';
  if (digits.startsWith('9792')) return 'TROY';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'MASTERCARD';
  return null;
}

export function detectIssuerBank(cardNumber: string): { name: string; color: string; short: string } {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.startsWith('4543') || digits.startsWith('5406')) {
    return { name: 'Garanti BBVA', color: '#00854A', short: 'BBVA' };
  }
  if (digits.startsWith('4506') || digits.startsWith('5200')) {
    return { name: 'Yapı Kredi', color: '#004990', short: 'YKB' };
  }
  if (digits.startsWith('4546') || digits.startsWith('5571')) {
    return { name: 'Akbank', color: '#E11D48', short: 'AKB' };
  }
  if (digits.startsWith('9792')) {
    return { name: 'Türkiye İş Bankası', color: '#1E3A8A', short: 'İŞB' };
  }
  return { name: 'Türkiye Finansal Banka A.Ş.', color: '#0F3B54', short: '3DS' };
}

export function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length === 0) return '';
  if (digits.length === 1 && Number(digits) > 1) {
    return `0${digits}/`;
  }
  if (digits.length <= 2) {
    return digits;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function isValidExpiry(value: string): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (year < currentYear) return false;
  if (year === currentYear && month < currentMonth) return false;
  return true;
}

export function generateOrderNumber(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `PRL-${randomDigits}`;
}
