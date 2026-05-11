import { Link } from "wouter";
import { useGetSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";

type InfoType = "about" | "contact" | "privacy" | "terms" | "disclaimer";

const INFO_CONFIG: Record<InfoType, { title: string; icon: string; field: keyof any; fallback: string }> = {
  about: {
    title: "About Us",
    icon: "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z",
    field: "aboutText",
    fallback: "This portal provides independent transparency reviews of popular apps, helping users make informed decisions before downloading. We analyze app permissions, privacy policies, and business practices to give you clear, unbiased verdicts.",
  },
  contact: {
    title: "Contact Us",
    icon: "M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z",
    field: "contactText",
    fallback: "Have questions or want to report an app? We'd love to hear from you. Please reach out to us through our official channels. We review all submissions and strive to respond within 48 hours.",
  },
  privacy: {
    title: "Privacy Policy",
    icon: "M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z",
    field: "privacyText",
    fallback: "We respect your privacy. This portal does not collect personal information beyond what is necessary to provide the service. We do not sell or share your data with third parties. Our app reviews are based on publicly available information.",
  },
  terms: {
    title: "Terms & Conditions",
    icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
    field: "termsText",
    fallback: "By using this portal, you agree to use it for informational purposes only. Our reviews represent our opinions based on available data. We are not responsible for any decisions made based on our content. Download links are provided as a convenience and we are not affiliated with the apps listed.",
  },
  disclaimer: {
    title: "Disclaimer",
    icon: "M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z",
    field: "disclaimerText",
    fallback: "The information on this portal is provided for general informational purposes. While we strive for accuracy, we make no guarantees about completeness or reliability. App ratings and verdicts are our editorial opinion and may not reflect everyone's experience.",
  },
};

export default function InfoPage({ type }: { type: InfoType }) {
  const config = INFO_CONFIG[type];
  const { data: settings } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });

  const content = settings ? (settings as any)[config.field] || config.fallback : config.fallback;

  return (
    <div className="mobile-container px-4 py-4 pb-10">
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mb-4 no-underline hover:text-foreground transition-colors">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        Back
      </Link>

      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl btn-red flex items-center justify-center flex-shrink-0 icon-shine">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d={config.icon} />
            </svg>
          </div>
          <h1 className="text-xl font-black text-foreground">{config.title}</h1>
        </div>
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{content}</p>
        </div>
      </div>
    </div>
  );
}
