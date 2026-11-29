export interface CurrencyOption {
  code: string;
  symbol: string;
  name: string;
  country: string;
}

export const CURRENCIES: CurrencyOption[] = [
  {code: 'Bs', symbol: 'Bs', name: 'Bolívar', country: 'Venezuela'},
  {code: 'USD', symbol: '$', name: 'Dólar Estadounidense', country: 'Estados Unidos'},
  {code: 'MXN', symbol: '$', name: 'Peso Mexicano', country: 'México'},
  {code: 'COP', symbol: '$', name: 'Peso Colombiano', country: 'Colombia'},
  {code: 'ARS', symbol: '$', name: 'Peso Argentino', country: 'Argentina'},
  {code: 'CLP', symbol: '$', name: 'Peso Chileno', country: 'Chile'},
  {code: 'PEN', symbol: 'S/', name: 'Sol Peruano', country: 'Perú'},
  {code: 'EUR', symbol: '€', name: 'Euro', country: 'Zona Euro'},
  {code: 'BRL', symbol: 'R$', name: 'Real Brasileño', country: 'Brasil'},
  {code: 'DOP', symbol: 'RD$', name: 'Peso Dominicano', country: 'República Dominicana'},
  {code: 'GTQ', symbol: 'Q', name: 'Quetzal', country: 'Guatemala'},
  {code: 'HNL', symbol: 'L', name: 'Lempira', country: 'Honduras'},
  {code: 'NIO', symbol: 'C$', name: 'Córdoba', country: 'Nicaragua'},
  {code: 'CRC', symbol: '₡', name: 'Colón', country: 'Costa Rica'},
  {code: 'PAB', symbol: 'B/.', name: 'Balboa', country: 'Panamá'},
  {code: 'PYG', symbol: '₲', name: 'Guaraní', country: 'Paraguay'},
  {code: 'UYU', symbol: '$U', name: 'Peso Uruguayo', country: 'Uruguay'},
  {code: 'BOB', symbol: 'Bs.', name: 'Boliviano', country: 'Bolivia'},
];

export const DEFAULT_CURRENCY_CODE = 'Bs';

export function getCurrencyByCode(code: string): CurrencyOption {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}
