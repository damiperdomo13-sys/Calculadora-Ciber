import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Check, Moon, RotateCcw, Search, Sun, X} from 'lucide-react';
import {ACCENT_COLORS, AccentColorOption} from '../constants/accents';
import {CURRENCIES, CurrencyOption} from '../constants/currencies';
import {PWAInstallButton} from './PWAInstallButton';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  selectedAccent: AccentColorOption;
  onSelectAccent: (accent: AccentColorOption) => void;
  selectedCurrency: CurrencyOption;
  onSelectCurrency: (currency: CurrencyOption) => void;
  onResetSettings: () => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  onClose,
  theme,
  onToggleTheme,
  selectedAccent,
  onSelectAccent,
  selectedCurrency,
  onSelectCurrency,
  onResetSettings,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredCurrencies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CURRENCIES;
    return CURRENCIES.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  if (!isOpen) return null;

  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Ajustes">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Cerrar menú"
        onClick={onClose}
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px] transition-opacity duration-200"
      />

      {/* Slide-over Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-gray-200 bg-white text-gray-900 shadow-2xl dark:border-neutral-800 dark:bg-[#1E1E1E] dark:text-white">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3.5 dark:border-neutral-800">
          <h2 className="text-base font-bold tracking-tight">Ajustes</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú de ajustes"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-gray-600 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-5">
          {/* 1. Theme Switcher */}
          <section aria-labelledby="theme-section-label">
            <h3
              id="theme-section-label"
              className="text-xs font-semibold tracking-wide text-gray-500 uppercase dark:text-neutral-400"
            >
              Apariencia
            </h3>
            <div className="mt-2.5 flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-neutral-800 dark:bg-[#242424]">
              <div className="flex items-center gap-3 min-w-0">
                {isDark ? (
                  <Moon className="h-5 w-5 shrink-0 text-neutral-200" aria-hidden="true" />
                ) : (
                  <Sun className="h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">
                    {isDark ? 'Modo Oscuro' : 'Modo Claro'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-neutral-400 truncate">
                    {isDark ? 'Ideal para poca luz' : 'Alto contraste diurno'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isDark}
                aria-label="Alternar entre Modo Oscuro y Modo Claro"
                onClick={onToggleTheme}
                className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                  isDark ? 'bg-[var(--accent)]' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform duration-150 ${
                    isDark ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </section>

          {/* 2. Accent Color Picker */}
          <section aria-labelledby="accent-section-label">
            <div className="flex items-baseline justify-between gap-2">
              <h3
                id="accent-section-label"
                className="text-xs font-semibold tracking-wide text-gray-500 uppercase dark:text-neutral-400"
              >
                Color de acento
              </h3>
              <span className="text-xs font-medium text-gray-600 dark:text-neutral-300">
                {selectedAccent.label}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-6 gap-1.5 rounded-xl border border-gray-200 bg-gray-50 p-2 dark:border-neutral-800 dark:bg-[#242424]">
              {ACCENT_COLORS.map((color) => {
                const isActive = color.id === selectedAccent.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    aria-label={`Color de acento ${color.label}`}
                    aria-pressed={isActive}
                    title={color.label}
                    onClick={() => onSelectAccent(color)}
                    className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <span
                      style={{backgroundColor: color.hex}}
                      className={`flex h-8 w-8 items-center justify-center rounded-full shadow-xs transition-all duration-150 ${
                        isActive
                          ? 'ring-2 ring-gray-900 ring-offset-2 ring-offset-gray-50 dark:ring-white dark:ring-offset-[#242424]'
                          : 'hover:scale-105'
                      }`}
                    >
                      {isActive && <Check className="h-4 w-4 text-white stroke-[2.75]" aria-hidden="true" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Currency Selector */}
          <section aria-labelledby="currency-section-label" className="flex flex-1 flex-col min-h-[220px]">
            <div className="flex items-baseline justify-between gap-2">
              <h3
                id="currency-section-label"
                className="text-xs font-semibold tracking-wide text-gray-500 uppercase dark:text-neutral-400"
              >
                Moneda Local
              </h3>
              <span className="text-xs font-medium text-gray-600 dark:text-neutral-300">
                Actual: {selectedCurrency.code}
              </span>
            </div>

            {/* Search Input */}
            <div className="relative mt-2.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-neutral-500"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar moneda o país..."
                aria-label="Buscar moneda o país"
                className="h-11 w-full rounded-xl border border-gray-300 bg-gray-50 pr-9 pl-10 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-[var(--accent)] focus:bg-white focus:outline-none dark:border-neutral-700 dark:bg-[#141414] dark:text-white dark:placeholder-neutral-500 dark:focus:border-[var(--accent)] dark:focus:bg-[#181818]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 dark:text-neutral-400 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Currency List */}
            <div
              role="listbox"
              aria-label="Lista de monedas"
              className="mt-3 flex-1 space-y-1 overflow-y-auto rounded-xl border border-gray-200 bg-gray-50 p-1.5 dark:border-neutral-800 dark:bg-[#161616]"
            >
              {filteredCurrencies.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-gray-500 dark:text-neutral-400">
                  No se encontraron monedas para &ldquo;{searchQuery}&rdquo;
                </p>
              ) : (
                filteredCurrencies.map((currency) => {
                  const isSelected = currency.code === selectedCurrency.code;
                  return (
                    <button
                      key={currency.code}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onSelectCurrency(currency);
                        onClose();
                      }}
                      className={`flex min-h-[46px] w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                        isSelected
                          ? 'bg-[var(--accent-soft)] text-gray-900 dark:text-white'
                          : 'text-gray-800 hover:bg-gray-200/60 dark:text-neutral-200 dark:hover:bg-neutral-800/80'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`inline-flex w-12 shrink-0 items-center justify-center rounded-md py-1 text-xs font-bold tabular-nums ${
                            isSelected
                              ? 'bg-[var(--accent)] text-white'
                              : 'bg-gray-200 text-gray-800 dark:bg-neutral-800 dark:text-neutral-200'
                          }`}
                        >
                          {currency.code}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">
                            {currency.name}{' '}
                            <span className="font-normal text-gray-500 dark:text-neutral-400">
                              ({currency.symbol})
                            </span>
                          </p>
                          <p className="text-xs text-gray-500 dark:text-neutral-400 truncate">
                            {currency.country}
                          </p>
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* PWA Install Action + Discreet Reset Settings Button */}
          <div className="space-y-2 border-t border-gray-200 pt-4 dark:border-neutral-800">
            <PWAInstallButton variant="drawer" />

            <button
              type="button"
              onClick={onResetSettings}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-800 dark:text-neutral-400 dark:hover:bg-neutral-800/70 dark:hover:text-neutral-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Restablecer ajustes</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
