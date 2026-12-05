import { act, renderHook } from "@testing-library/react";
import { type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { LanguageProvider, useLanguage, type Language } from "@/contexts/LanguageContext";

const expectedClimateCopy: Record<Language, { label: string; placeholder: string; tropical: string }> = {
  en: {
    label: "Usual climate",
    placeholder: "Choose your area's usual weather",
    tropical: "Hot most of the year",
  },
  te: {
    label: "ప్రాంత వాతావరణం",
    placeholder: "మీ ప్రాంత వాతావరణాన్ని ఎంచుకోండి",
    tropical: "ఏడాది పొడవునా వేడి",
  },
  hi: {
    label: "इलाके का मौसम",
    placeholder: "अपने इलाके का मौसम चुनें",
    tropical: "साल भर गर्म",
  },
  ta: {
    label: "பகுதியின் வானிலை",
    placeholder: "உங்கள் பகுதியின் வழக்கமான வானிலையைத் தேர்ந்தெடுக்கவும்",
    tropical: "ஆண்டு முழுவதும் வெப்பம்",
  },
  kn: {
    label: "ಪ್ರದೇಶದ ಹವಾಮಾನ",
    placeholder: "ನಿಮ್ಮ ಪ್ರದೇಶದ ಸಾಮಾನ್ಯ ಹವಾಮಾನ ಆಯ್ಕೆಮಾಡಿ",
    tropical: "ವರ್ಷದ ಬಹುಪಾಲು ಬಿಸಿ",
  },
  mr: {
    label: "तुमच्या भागातील हवामान",
    placeholder: "तुमच्या भागातील नेहमीचे हवामान निवडा",
    tropical: "बहुतेक वर्षभर उष्ण",
  },
};

const wrapper = ({ children }: { children: ReactNode }) => (
  <LanguageProvider>{children}</LanguageProvider>
);

describe("Crop Advisor climate translations", () => {
  it("updates the climate label, prompt, and choice when the selected language changes", () => {
    const { result } = renderHook(() => useLanguage(), { wrapper });

    for (const [language, copy] of Object.entries(expectedClimateCopy) as [Language, (typeof expectedClimateCopy)[Language]][]) {
      act(() => result.current.setLanguage(language));

      expect(result.current.t("cropAdvisor.climate")).toBe(copy.label);
      expect(result.current.t("cropAdvisor.climatePlaceholder")).toBe(copy.placeholder);
      expect(result.current.t("cropAdvisor.climateTypes.tropical")).toBe(copy.tropical);
    }
  });
});