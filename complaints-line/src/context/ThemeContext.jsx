import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { lightColors, darkColors, elevations } from '../theme';

const ThemeContext = createContext({
  colors: lightColors,
  isDark: false,
  elevations,
});

/**
 * Sigue el esquema de color del sistema (claro u oscuro) y expone la paleta
 * activa. `useColorScheme` es reactivo en iOS, Android y web.
 */
export function ThemeProvider({ children }) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const value = useMemo(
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

export function useTheme() {
  return useContext(ThemeContext);
}

export default ThemeContext;
