/** Only the fixed campaign code is submitted; never the full URL or visitor identifier. */
export function signupAttribution(): { marketing_consent: boolean; marketing_campaign?: "linkedin" | "facebook" | "instagram" | "cp-contractor-introduction-v1" | "cp-business-introduction-v1" } {
  try {
    const privacy = navigator as Navigator & { globalPrivacyControl?: boolean };
    const choice = JSON.parse(localStorage.getItem("mia-analytics-v1:contract-pros:choice") || "null");
    if (!choice || choice.yes !== true || !Number.isFinite(choice.at) || choice.at > Date.now() || Date.now() - choice.at >= 30*86400000 || privacy.globalPrivacyControl === true || navigator.doNotTrack === "1") return { marketing_consent: false };
    const cookies = document.cookie.split(";").map(x => x.trim()).filter(x => x.startsWith("mia_cp_campaign_v1="));
    if (cookies.length !== 1) return { marketing_consent: false };
    const code = cookies[0].slice("mia_cp_campaign_v1=".length);
    if (code === "linkedin" || code === "facebook" || code === "instagram" || code === "cp-contractor-introduction-v1" || code === "cp-business-introduction-v1") return { marketing_consent: true, marketing_campaign: code };
  } catch { /* Optional analytics failure must not prevent signup. */ }
  return { marketing_consent: false };
}
