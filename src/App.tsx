import React, {useEffect, useMemo, useState} from 'react';
import {Menu} from 'lucide-react';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PWAInstallButton} from './components/PWAInstallButton';
import {SettingsDrawer} from './components/SettingsDrawer';
import {ACCENT_COLORS, AccentColorOption, DEFAULT_ACCENT_ID, getAccentById} from './constants/accents';
import {CurrencyOption, DEFAULT_CURRENCY_CODE, getCurrencyByCode} from './constants/currencies';
import {
  calculateAmountFromTime,
  calculateTimeFromAmount,
  formatNaturalTime,
  padTwoDigits,
  sanitizeDecimalInput,
  sanitizeIntegerInput,
} from './utils/calculator';

const STORAGE_KEYS = {
  HOURLY_RATE: 'ciber_hourly_rate',
  CURRENCY: 'ciber_currency',
  THEME: 'ciber_theme',
  ACCENT: 'ciber_accent_color',
} as const;

type ThemeMode = 'dark' | 'light';
type LastEditedField = 'monto' | 'tiempo' | null;

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'dark';
}

function getInitialCurrency(): CurrencyOption {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENCY);
    if (saved) {
      return getCurrencyByCode(saved);
    }
  } catch {
    // Ignore storage errors
  }
  return getCurrencyByCode(DEFAULT_CURRENCY_CODE);
}

function getInitialAccent(): AccentColorOption {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.ACCENT);
    if (saved) {
      return getAccentById(saved);
    }
  } catch {
    // Ignore storage errors
  }
  return getAccentById(DEFAULT_ACCENT_ID);
}

function getInitialHourlyRate(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.HOURLY_RATE);
    if (saved !== null) {
      return sanitizeDecimalInput(saved);
    }
  } catch {
    // Ignore storage errors
  }
  return '';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [selectedAccent, setSelectedAccent] = useState<AccentColorOption>(getInitialAccent);
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyOption>(getInitialCurrency);
  const [hourlyRate, setHourlyRate] = useState<string>(getInitialHourlyRate);

  // Non-persisted calculation fields (always start empty on app launch)
  const [amount, setAmount] = useState<string>('');
  const [hours, setHours] = useState<string>('');
  const [minutes, setMinutes] = useState<string>('');
  const [lastEdited, setLastEdited] = useState<LastEditedField>(null);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Sync dark/light mode class, accent CSS variables, & theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    root.style.setProperty('--accent', selectedAccent.hex);
    root.style.setProperty('--accent-hover', selectedAccent.hoverHex);
    root.style.setProperty('--accent-active', selectedAccent.activeHex);
    root.style.setProperty(
      '--accent-soft',
      theme === 'dark' ? selectedAccent.softBgDark : selectedAccent.softBgLight,
    );

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#121212' : '#F3F4F6');
    }

    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme, selectedAccent]);

  // Persist accent color choice
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACCENT, selectedAccent.id);
    } catch {
      // Ignore storage errors
    }
  }, [selectedAccent]);

  // Persist currency choice
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENCY, selectedCurrency.code);
    } catch {
      // Ignore storage errors
    }
  }, [selectedCurrency]);

  // Persist hourly rate automatically
  useEffect(() => {
    try {
      if (hourlyRate.trim() === '') {
        localStorage.removeItem(STORAGE_KEYS.HOURLY_RATE);
      } else {
        localStorage.setItem(STORAGE_KEYS.HOURLY_RATE, hourlyRate);
      }
    } catch {
      // Ignore storage errors
    }
  }, [hourlyRate]);

  const parsedRate = parseFloat(hourlyRate);
  const hasValidRate = Number.isFinite(parsedRate) && parsedRate > 0;

  const parsedHours = parseInt(hours || '0', 10) || 0;
  const parsedMinutes = parseInt(minutes || '0', 10) || 0;

  const naturalTimeLabel = useMemo(() => {
    return formatNaturalTime(parsedHours, parsedMinutes);
  }, [parsedHours, parsedMinutes]);

  const handleHourlyRateChange = (raw: string) => {
    const clean = sanitizeDecimalInput(raw);
    setHourlyRate(clean);

    const nextRate = parseFloat(clean);
    if (!Number.isFinite(nextRate) || nextRate <= 0) {
      if (lastEdited === 'monto') {
        setHours('');
        setMinutes('');
      } else if (lastEdited === 'tiempo') {
        setAmount('');
      }
      return;
    }

    if (lastEdited === 'monto') {
      const parsedAmount = parseFloat(amount);
      if (Number.isFinite(parsedAmount) && parsedAmount > 0) {
        const {horas, minutos} = calculateTimeFromAmount(parsedAmount, nextRate);
        setHours(padTwoDigits(horas));
        setMinutes(padTwoDigits(minutos));
      } else {
        setHours('');
        setMinutes('');
      }
    } else if (lastEdited === 'tiempo') {
      const totalMins = parsedHours * 60 + parsedMinutes;
      if (totalMins > 0) {
        setAmount(calculateAmountFromTime(parsedHours, parsedMinutes, nextRate));
      } else {
        setAmount('');
      }
    }
  };

  const handleClearHourlyRate = () => {
    setHourlyRate('');
    if (lastEdited === 'monto') {
      setHours('');
      setMinutes('');
    } else if (lastEdited === 'tiempo') {
      setAmount('');
    }
  };

  const handleAmountChange = (raw: string) => {
    const clean = sanitizeDecimalInput(raw);
    setAmount(clean);
    setLastEdited('monto');

    const nextAmount = parseFloat(clean);
    if (!hasValidRate || !Number.isFinite(nextAmount) || nextAmount <= 0) {
      setHours('');
      setMinutes('');
      return;
    }

    const {horas, minutos} = calculateTimeFromAmount(nextAmount, parsedRate);
    setHours(padTwoDigits(horas));
    setMinutes(padTwoDigits(minutos));
  };

  const handleHoursChange = (raw: string) => {
    const clean = sanitizeIntegerInput(raw, 3);
    setHours(clean);
    setLastEdited('tiempo');

    const h = parseInt(clean || '0', 10) || 0;
    const m = parseInt(minutes || '0', 10) || 0;

    if (!hasValidRate || (h === 0 && m === 0)) {
      setAmount('');
      return;
    }

    setAmount(calculateAmountFromTime(h, m, parsedRate));
  };

  const handleMinutesChange = (raw: string) => {
    const clean = sanitizeIntegerInput(raw, 2);
    setMinutes(clean);
    setLastEdited('tiempo');

    const h = parseInt(hours || '0', 10) || 0;
    const m = parseInt(clean || '0', 10) || 0;

    if (!hasValidRate || (h === 0 && m === 0)) {
      setAmount('');
      return;
    }

    setAmount(calculateAmountFromTime(h, m, parsedRate));
  };

  const handleTimeBlur = () => {
    if (hours === '' && minutes === '') {
      return;
    }

    const rawH = parseInt(hours || '0', 10) || 0;
    const rawM = parseInt(minutes || '0', 10) || 0;

    if (rawH === 0 && rawM === 0) {
      setHours('');
      setMinutes('');
      if (lastEdited === 'tiempo') {
        setAmount('');
      }
      return;
    }

    const normalizedH = rawH + Math.floor(rawM / 60);
    const normalizedM = rawM % 60;

    setHours(padTwoDigits(normalizedH));
    setMinutes(padTwoDigits(normalizedM));
  };

  const handleClearCalculation = () => {
    setAmount('');
    setHours('');
    setMinutes('');
    setLastEdited(null);
  };

  const handleResetSettings = () => {
    setTheme('dark');
    setSelectedCurrency(getCurrencyByCode(DEFAULT_CURRENCY_CODE));
    setSelectedAccent(ACCENT_COLORS[0]);
  };

  const needsRateHint =
    !hasValidRate && (amount.trim() !== '' || parsedHours > 0 || parsedMinutes > 0);

  return (
    <div className="flex min-h-dvh flex-col bg-[#F3F4F6] text-[#111827] transition-colors duration-200 dark:bg-[#121212] dark:text-white">
      {/* Minimal Top Bar (left clean, hamburger menu right) */}
      <header className="sticky top-0 z-30 bg-[#F3F4F6]/90 backdrop-blur-md dark:bg-[#121212]/90">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-end px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Abrir menú de ajustes"
            aria-expanded={isDrawerOpen}
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-gray-700 transition-colors duration-150 hover:bg-gray-200/70 hover:text-gray-900 dark:text-neutral-200 dark:hover:bg-neutral-800 dark:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Centered Calculator Workspace */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 pb-8 pt-2 sm:px-6">
        <section
          aria-labelledby="calculator-card-title"
          className="w-full max-w-lg rounded-2xl border border-gray-200 bg-[#FFFFFF] p-5 shadow-md transition-colors duration-200 sm:p-7 dark:border-neutral-800 dark:bg-[#242424] dark:shadow-xl dark:shadow-black/40"
        >
          <h1
            id="calculator-card-title"
            className="text-center text-xl font-bold tracking-tight text-[#111827] sm:text-2xl dark:text-white"
          >
            Calculadora de Ciber
          </h1>

          <div className="mt-6 space-y-5">
            {/* Row 1: Precio por hora */}
            <div>
              <label
                htmlFor="hourly-rate-input"
                className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-neutral-200"
              >
                Precio por hora ({selectedCurrency.code})
              </label>
              <div className="flex items-center gap-2.5">
                <input
                  id="hourly-rate-input"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={hourlyRate}
                  onChange={(e) => handleHourlyRateChange(e.target.value)}
                  placeholder="0.00"
                  className="font-digital h-[52px] min-w-0 flex-1 rounded-xl border border-gray-300 bg-gray-50 px-4 text-lg font-semibold text-[#111827] placeholder-gray-400 transition-colors duration-150 focus:border-[var(--accent)] focus:bg-white focus:outline-none dark:border-neutral-700 dark:bg-[#181818] dark:text-white dark:placeholder-neutral-500 dark:focus:border-[var(--accent)] dark:focus:bg-[#141414]"
                />
                <button
                  type="button"
                  onClick={handleClearHourlyRate}
                  className="flex h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[var(--accent)] px-2.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] active:bg-[var(--accent-active)] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  Limpiar
                </button>
              </div>
            </div>

            {/* Row 2: Monto */}
            <div>
              <label
                htmlFor="amount-input"
                className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-neutral-200"
              >
                Monto ({selectedCurrency.code})
              </label>
              <div className="flex items-center gap-2.5">
                <input
                  id="amount-input"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={amount}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  placeholder="0.00"
                  className="font-digital h-[52px] min-w-0 flex-1 rounded-xl border border-gray-300 bg-gray-50 px-4 text-lg font-semibold text-[#111827] placeholder-gray-400 transition-colors duration-150 focus:border-[var(--accent)] focus:bg-white focus:outline-none dark:border-neutral-700 dark:bg-[#181818] dark:text-white dark:placeholder-neutral-500 dark:focus:border-[var(--accent)] dark:focus:bg-[#141414]"
                />
                <button
                  type="button"
                  onClick={handleClearCalculation}
                  className="flex h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[var(--accent)] px-2.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] active:bg-[var(--accent-active)] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  Limpiar
                </button>
              </div>
            </div>

            {/* Row 3: Tiempo (HH : MM) */}
            <div>
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-gray-700 dark:text-neutral-200">
                  Tiempo (HH : MM)
                </span>
              </div>

              <div className="flex items-start gap-2.5">
                {/* Dual Digital Time Selector */}
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  {/* Horas */}
                  <div className="flex min-w-0 flex-1 flex-col items-center">
                    <input
                      id="hours-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      aria-label="Horas"
                      maxLength={3}
                      value={hours}
                      onFocus={(e) => e.currentTarget.select()}
                      onChange={(e) => handleHoursChange(e.target.value)}
                      onBlur={handleTimeBlur}
                      placeholder="00"
                      className="font-digital h-[52px] w-full rounded-xl border border-gray-300 bg-gray-50 px-2 text-center text-2xl font-bold tracking-wider text-[#111827] placeholder-gray-400 transition-colors duration-150 focus:border-[var(--accent)] focus:bg-white focus:outline-none dark:border-neutral-700 dark:bg-[#181818] dark:text-white dark:placeholder-neutral-500 dark:focus:border-[var(--accent)] dark:focus:bg-[#141414]"
                    />
                    <label
                      htmlFor="hours-input"
                      className="mt-1 text-xs font-medium text-gray-500 dark:text-neutral-400"
                    >
                      Horas
                    </label>
                  </div>

                  <span
                    aria-hidden="true"
                    className="font-digital -mt-5 select-none text-2xl font-bold text-gray-400 dark:text-neutral-400"
                  >
                    :
                  </span>

                  {/* Minutos */}
                  <div className="flex min-w-0 flex-1 flex-col items-center">
                    <input
                      id="minutes-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      aria-label="Minutos"
                      maxLength={2}
                      value={minutes}
                      onFocus={(e) => e.currentTarget.select()}
                      onChange={(e) => handleMinutesChange(e.target.value)}
                      onBlur={handleTimeBlur}
                      placeholder="00"
                      className="font-digital h-[52px] w-full rounded-xl border border-gray-300 bg-gray-50 px-2 text-center text-2xl font-bold tracking-wider text-[#111827] placeholder-gray-400 transition-colors duration-150 focus:border-[var(--accent)] focus:bg-white focus:outline-none dark:border-neutral-700 dark:bg-[#181818] dark:text-white dark:placeholder-neutral-500 dark:focus:border-[var(--accent)] dark:focus:bg-[#141414]"
                    />
                    <label
                      htmlFor="minutes-input"
                      className="mt-1 text-xs font-medium text-gray-500 dark:text-neutral-400"
                    >
                      Minutos
                    </label>
                  </div>
                </div>

                {/* Limpiar Tiempo */}
                <button
                  type="button"
                  onClick={handleClearCalculation}
                  className="mt-1 flex h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[var(--accent)] px-2.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] active:bg-[var(--accent-active)] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  Limpiar
                </button>
              </div>

              {/* Discreet Readable Time Equivalence */}
              {naturalTimeLabel && (
                <p
                  aria-live="polite"
                  className="mt-2.5 text-xs font-medium text-gray-500 dark:text-neutral-400"
                >
                  Equivale a: {naturalTimeLabel}
                </p>
              )}

              {/* Helper prompt when rate is missing */}
              {needsRateHint && (
                <p className="mt-2 text-xs font-medium text-[var(--accent)]">
                  Ingresa el precio por hora para calcular el equivalente.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Subtle In-App PWA Install Prompt (automatically hidden if already installed) */}
        <div className="mt-5 flex justify-center">
          <PWAInstallButton variant="inline" />
        </div>
      </main>

      {/* Settings Drawer (Hamburger Menu) */}
      <SettingsDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        selectedAccent={selectedAccent}
        onSelectAccent={setSelectedAccent}
        selectedCurrency={selectedCurrency}
        onSelectCurrency={setSelectedCurrency}
        onResetSettings={handleResetSettings}
      />

      {/* Offline Status Indicator */}
      <OfflineIndicator />
    </div>
  );
}
