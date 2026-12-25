import { Link } from "react-router-dom";
import { FileText, ArrowLeft } from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";

const SECTIONS = [
  ["acceptance", "1. Acceptance of terms", [
    "By creating an account or using DropUI (the “Service”), you agree to these Terms of Service. If you use the Service on behalf of an organization, you agree to these terms on behalf of that organization.",
    "If you do not agree with these terms, do not use the Service.",
  ]],
  ["accounts", "2. Accounts", [
    "You are responsible for maintaining the confidentiality of your login credentials and for all activity under your account. Provide accurate information and notify the operator promptly of any unauthorized use.",
    "You must be at least 13 years old to use the Service.",
  ]],
  ["content", "3. Your content", [
    "You retain all rights to the designs, text, images and other content you create or upload. You grant DropUI only the limited permission needed to host, process and display that content in order to provide the Service.",
    "You are responsible for your content and for ensuring it does not infringe the rights of others or violate applicable law.",
  ]],
  ["acceptable-use", "4. Acceptable use", [
    "Do not use DropUI to create or publish unlawful, harmful, deceptive or abusive content, including phishing pages, malware distribution, harassment, or content that infringes intellectual property.",
    "Do not attempt to access other users’ private projects, bypass authentication or rate limits, probe or disrupt the Service, or upload malicious files.",
    "Components published to the registry must be safe, functional and free of malicious code.",
  ]],
  ["publishing", "5. Publishing and forms", [
    "Published pages are publicly accessible at their shareable links. You are responsible for the information you choose to make public.",
    "Contact forms on published pages collect submissions from visitors and store them for the project owner. Do not use forms to collect sensitive data such as passwords, payment card numbers or government identifiers.",
    "We may remove published content or suspend accounts that violate these terms.",
  ]],
  ["third-party", "6. Third-party services", [
    "The Service may integrate with third-party providers such as Cloudinary, Google, GitHub or OpenAI when configured by the operator. Your use of those features is also subject to the providers’ terms and policies.",
  ]],
  ["availability", "7. Availability and changes", [
    "DropUI is provided on an “as is” and “as available” basis. Features may change, be suspended or be discontinued at any time. We do not guarantee uninterrupted or error-free operation, so keep backups of important content using the CLI export.",
  ]],
  ["termination", "8. Termination", [
    "You may stop using the Service at any time and may request account deletion. We may suspend or terminate access for violations of these terms or to protect the Service and its users.",
  ]],
  ["liability", "9. Limitation of liability", [
    "To the maximum extent permitted by law, DropUI and its maintainers will not be liable for indirect, incidental, special or consequential damages, or for loss of data, profits or business, arising from your use of the Service.",
  ]],
  ["changes", "10. Changes to these terms", [
    "We may update these terms from time to time. Continued use of the Service after changes take effect constitutes acceptance of the revised terms. The “Last updated” date reflects the latest revision.",
  ]],
];

export default function Terms() {
  return (
    <PublicLayout>
      <div className="mx-auto w-full max-w-3xl px-6 py-14">
        <Link to="/" className="ui-btn ui-btn-ghost ui-btn-sm -ml-2 no-underline"><ArrowLeft size={14} /> Back</Link>
        <span className="ui-badge mt-6"><FileText size={12} /> Legal</span>
        <h1 className="mt-4 text-[36px] font-semibold leading-tight tracking-[-0.035em]">Terms of Service</h1>
        <p className="mt-3 text-[13.5px]" style={{ color: "var(--ui-muted)" }}>Last updated: December 25, 2026</p>
        <p className="mt-6 text-[15px] leading-7" style={{ color: "var(--ui-muted)" }}>
          Clear rules for using DropUI to design, publish and share your work.
        </p>
        <div className="mt-10 space-y-10">
          {SECTIONS.map(([id, title, paragraphs]) => (
            <section key={id} id={id} className="scroll-mt-24">
              <h2 className="text-[18px] font-semibold tracking-tight">{title}</h2>
              {paragraphs.map((p) => <p key={p.slice(0, 24)} className="mt-3 text-[14px] leading-7" style={{ color: "var(--ui-muted)" }}>{p}</p>)}
            </section>
          ))}
        </div>
        <div className="ui-card mt-12 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px]" style={{ color: "var(--ui-muted)" }}>See also our <Link to="/privacy" className="font-medium underline">Privacy Policy</Link>.</p>
          <Link to="/dashboard" className="ui-btn ui-btn-sm no-underline">Go to dashboard</Link>
        </div>
      </div>
    </PublicLayout>
  );
}
