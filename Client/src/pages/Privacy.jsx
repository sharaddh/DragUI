import { Link } from "react-router-dom";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";

const SECTIONS = [
  {
    id: "overview",
    title: "1. Overview",
    body: [
      "DropUI (“we”, “us”) is a visual design studio that lets you build, save and publish web pages. This Privacy Policy explains what information we collect, how we use it, and the choices you have.",
      "We aim to collect only what is needed to operate the product: account details, the designs you create, and the messages submitted through forms on pages you publish.",
    ],
  },
  {
    id: "data-we-collect",
    title: "2. Information we collect",
    body: [
      "Account information: your email address, username, a bcrypt hash of your password (never the password itself), and optional profile details you choose to add. If you sign in with Google or GitHub, we receive basic profile information such as your name, email and avatar.",
      "Project content: the designs, component trees, project names, descriptions, and publishing settings you save. Public projects and their designs are visible to anyone with the link.",
      "Form submissions: if you add a Contact form to a published page, we store the visitor’s email address, message, form identifier and timestamp so the project owner can read them. Do not submit sensitive personal information through published forms.",
      "Uploads: images you upload are sent to Cloudinary, our image hosting provider, and stored according to their policies.",
      "Technical data: authentication tokens stored in your browser’s localStorage, theme preferences, and standard server logs (such as IP address, request path and timestamps) used for security and debugging.",
    ],
  },
  {
    id: "how-we-use",
    title: "3. How we use information",
    body: [
      "To provide and secure the service — authenticating users, enforcing ownership of private projects, delivering form submissions to the correct owner, and preventing abuse such as rate-limit violations.",
      "To operate optional features you choose to use, such as the component registry, marketplace listings, the CLI login flow, and AI-assisted tooling when configured by the operator.",
      "We do not sell your personal information. We do not use your private designs or form submissions for advertising.",
    ],
  },
  {
    id: "storage",
    title: "4. Storage, retention and deletion",
    body: [
      "Account data and project content are stored in the database configured by the DropUI operator. You can delete projects from your dashboard at any time. Deleting a project also deletes its form submissions.",
      "You may request deletion of your account by contacting the operator of the instance you use. Once deleted, your profile and private projects are removed, except where retention is required for legal or security reasons.",
      "Published pages are accessible to anyone with the link until you make them private, delete the project, or the service is discontinued.",
    ],
  },
  {
    id: "sharing",
    title: "5. Sharing and third parties",
    body: [
      "Depending on which features are enabled by the instance operator, limited data may be processed by: Cloudinary (image hosting), Google or GitHub (OAuth sign-in), OpenAI (optional AI features), and email or analytics providers configured by the operator.",
      "We may disclose information if required by law or to protect the rights, safety and security of our users and the service.",
    ],
  },
  {
    id: "cookies",
    title: "6. Cookies and local storage",
    body: [
      "DropUI uses browser localStorage for your login token, admin token, theme preference and interface settings. We do not use advertising cookies. You can clear this data at any time through your browser settings, which will sign you out.",
    ],
  },
  {
    id: "security",
    title: "7. Security",
    body: [
      "Passwords are hashed with bcrypt, traffic is expected to be served over HTTPS in production, and admin and user authentication are separated. Private projects and form inboxes are restricted to their owners.",
      "No method of transmission or storage is completely secure. Use a strong, unique password and report suspected vulnerabilities through the repository’s issue tracker or security contact.",
    ],
  },
  {
    id: "children",
    title: "8. Children’s privacy",
    body: [
      "DropUI is not directed to children under 13, and we do not knowingly collect personal information from children. If you believe a child has provided us with personal information, please contact the operator so it can be removed.",
    ],
  },
  {
    id: "changes",
    title: "9. Changes and contact",
    body: [
      "We may update this policy from time to time. Material changes will be reflected by the “Last updated” date on this page.",
      "For privacy questions or requests, contact the maintainer via the project repository.",
    ],
  },
];

export default function Privacy() {
  return (
    <PublicLayout>
      <div className="mx-auto w-full max-w-3xl px-6 py-14">
        <Link to="/" className="ui-btn ui-btn-ghost ui-btn-sm -ml-2 no-underline"><ArrowLeft size={14} /> Back</Link>
        <span className="ui-badge mt-6"><ShieldCheck size={12} /> Legal</span>
        <h1 className="mt-4 text-[36px] font-semibold leading-tight tracking-[-0.035em]">Privacy Policy</h1>
        <p className="mt-3 text-[13.5px]" style={{ color: "var(--ui-muted)" }}>Last updated: December 25, 2026</p>
        <p className="mt-6 text-[15px] leading-7" style={{ color: "var(--ui-muted)" }}>
          Your designs belong to you. This policy describes what DropUI stores and how it is handled.
        </p>
        <div className="mt-10 space-y-10">
          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="text-[18px] font-semibold tracking-tight">{s.title}</h2>
              {s.body.map((p) => <p key={p.slice(0, 24)} className="mt-3 text-[14px] leading-7" style={{ color: "var(--ui-muted)" }}>{p}</p>)}
            </section>
          ))}
        </div>
        <div className="ui-card mt-12 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px]" style={{ color: "var(--ui-muted)" }}>Also read our <Link to="/terms" className="font-medium underline">Terms of Service</Link> and <Link to="/docs" className="font-medium underline">Documentation</Link>.</p>
          <Link to="/dashboard" className="ui-btn ui-btn-sm no-underline">Go to dashboard</Link>
        </div>
      </div>
    </PublicLayout>
  );
}
