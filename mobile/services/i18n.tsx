import React, { createContext, useContext, useState } from 'react';
import { I18nManager } from 'react-native';

export type MobileLang = 'ar' | 'fr' | 'en';

interface MobileI18nContextType {
  lang: MobileLang;
  setLang: (lang: MobileLang) => void;
  dir: 'rtl' | 'ltr';
  isRTL: boolean;
  fontRegular: string | undefined;
  fontBold: string | undefined;
  fontBlack: string | undefined;
}

const MobileI18nContext = createContext<MobileI18nContextType>({
  lang: 'ar',
  setLang: () => {},
  dir: 'rtl',
  isRTL: true,
  fontRegular: 'Cairo_400Regular',
  fontBold: 'Cairo_700Bold',
  fontBlack: 'Cairo_900Black',
});

export function MobileLanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<MobileLang>('ar');

  const setLang = (next: MobileLang) => {
    setLangState(next);
    const shouldRtl = next === 'ar';
    try {
      I18nManager.allowRTL(shouldRtl);
      I18nManager.forceRTL(shouldRtl);
    } catch {
      // ignore if unsupported
    }
  };

  const isRTL = lang === 'ar';
  const dir: 'rtl' | 'ltr' = isRTL ? 'rtl' : 'ltr';

  return (
    <MobileI18nContext.Provider
      value={{
        lang,
        setLang,
        dir,
        isRTL,
        fontRegular: isRTL ? 'Cairo_400Regular' : undefined,
        fontBold: isRTL ? 'Cairo_700Bold' : undefined,
        fontBlack: isRTL ? 'Cairo_900Black' : undefined,
      }}
    >
      {children}
    </MobileI18nContext.Provider>
  );
}

export function useMobileLanguage() {
  return useContext(MobileI18nContext);
}
