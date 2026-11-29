export function sanitizeDecimalInput(raw: string): string {
  // Replace comma with dot for LatAm mobile keypads
  const normalized = raw.replace(/,/g, '.');
  let result = '';
  let hasDot = false;

  for (const ch of normalized) {
    if (ch >= '0' && ch <= '9') {
      result += ch;
    } else if (ch === '.' && !hasDot) {
      hasDot = true;
      result += result.length === 0 ? '0.' : '.';
    }
  }

  return result;
}

export function sanitizeIntegerInput(raw: string, maxLength = 3): string {
  const digits = raw.replace(/\D/g, '');
  return digits.slice(0, maxLength);
}

export function padTwoDigits(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

export function calculateTimeFromAmount(
  monto: number,
  precioHora: number,
): {horas: number; minutos: number} {
  if (!Number.isFinite(monto) || !Number.isFinite(precioHora) || monto <= 0 || precioHora <= 0) {
    return {horas: 0, minutos: 0};
  }
  const totalMinutos = Math.round((monto / precioHora) * 60);
  const horas = Math.floor(totalMinutos / 60);
  const minutos = totalMinutos % 60;
  return {horas, minutos};
}

export function calculateAmountFromTime(
  horas: number,
  minutos: number,
  precioHora: number,
): string {
  if (!Number.isFinite(precioHora) || precioHora <= 0) {
    return '';
  }
  const totalMinutes = Math.max(0, horas) * 60 + Math.max(0, minutos);
  if (totalMinutes <= 0) {
    return '';
  }
  const monto = (totalMinutes / 60) * precioHora;
  return monto.toFixed(2);
}

export function formatNaturalTime(horas: number, minutos: number): string {
  const h = Math.max(0, Math.floor(horas));
  const m = Math.max(0, Math.floor(minutos));

  // Normalize overflow if user typed e.g. 90 minutes before blur
  const normalizedHours = h + Math.floor(m / 60);
  const normalizedMinutes = m % 60;

  if (normalizedHours === 0 && normalizedMinutes === 0) {
    return '';
  }

  const parts: string[] = [];
  if (normalizedHours > 0) {
    parts.push(`${normalizedHours} h`);
  }
  if (normalizedMinutes > 0) {
    parts.push(`${normalizedMinutes} min`);
  }

  return parts.join(' ');
}
