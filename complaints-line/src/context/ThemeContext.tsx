import React, { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import {
  lightColors,
  darkColors,
  elevations,
  type Palette,
} from '../theme';

export interface ThemeValue {
  colors: Palette;
  isDark: boolean;
  elevations: typeof elevations;
}

const ThemeContext = createContext<ThemeValue>({
  colors: lightColors,
  isDark: false,
  elevations,
});

/**
 * Sigue el esquema de color del sistema (claro u oscuro) y expone la paleta
 * activa. `useColorScheme` es reactivo en iOS, Android y web.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const value = useMemo<ThemeValue>(
    () => ({
      colors: isDark ? darkColors : lightColors,
      isDark,
      elevations,
    }),
    [isDark],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeValue {
  return useContext(ThemeContext);
}

export default ThemeContext;
