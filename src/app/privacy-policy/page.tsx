import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Lock, ExternalLink, CheckCircle2, AlertCircle, FileText, Database, KeyRound, Mail, HardDrive } from 'lucide-react';
import { COMPANY_NAME } from '@/config/site';

export const metadata: Metadata = {
  title: `Privacy Policy | ${COMPANY_NAME}`,
  description: `Privacy Policy for ${COMPANY_NAME} Custom AI Tools platform. Explains data processing, Google API Limited Use compliance, AI usage, and data subject rights under the DPDP Act 2023.`,
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-xl overflow-hidden flex items-center justify-center p-0.5 bg-slate-900 border border-slate-800 shadow-sm group-hover:scale-105 transition-transform duration-200 shrink-0">
              <img
                src="/bodhixtech_logo.png"
                alt={COMPANY_NAME}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="font-bold text-sm tracking-tight text-white block">
                {COMPANY_NAME}
              </span>
              <span className="text-[10px] text-indigo-400 font-medium -mt-0.5 block uppercase tracking-wider">
                Privacy &amp; Data Protection
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3 text-xs">
            <Link
              href="/terms-and-conditions"
              className="px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 font-medium transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to App</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        {/* Title Section */}
        <div className="space-y-4 pb-6 border-b border-slate-800">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>DPDP Act 2023 &amp; Google API Policy Compliant</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Privacy Policy
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <span>Last updated: <strong>30 November 2026</strong></span>
            <span>•</span>
            <span>Operator: <strong>Narayan dewasi (BodhixTech)</strong></span>
            <span>•</span>
            <span>Location: <strong>Jaipur, Rajasthan, India</strong></span>
          </div>
        </div>

        {/* Content Sections */}
        <div className="space-y-10 text-sm text-slate-300 leading-relaxed">
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">1.</span>
              <span>Who We Are and What This Policy Covers</span>
            </h2>
            <p>
              Custom AI Tools (&quot;the Service&quot;, &quot;we&quot;, &quot;us&quot;, &quot;our&quot;) is an autonomous AI agent and workflow platform accessible at{' '}
              <a href="https://customaitools.bodhixtech.in" className="text-indigo-400 hover:underline">
                https://customaitools.bodhixtech.in
              </a>, operated by <strong>BodhixTech (Narayan dewasi)</strong> located in <strong>Jaipur, Rajasthan, India</strong>. You can reach us at{' '}
              <a href="mailto:narainad308@gmail.com" className="text-indigo-400 hover:underline">
                narainad308@gmail.com
              </a>.
            </p>
            <p>
              The Service enables users to build, govern, and deploy custom automation &quot;tools&quot;. A tool receives data through secure webhook endpoints or user input fields, utilizes artificial intelligence to generate structured content, and performs user-configured actions: sending outbound emails, reading/writing rows to Google Sheets, and calling third-party API endpoints.
            </p>
            <p>
              This Privacy Policy explains what personal data we collect, why and how it is processed, who receives it, and the rights and choices available to you:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
              <li>
                <strong>Account Data:</strong> For data related to your account registration and management, BodhixTech acts as the <strong>Data Fiduciary / Data Controller</strong>.
              </li>
              <li>
                <strong>Customer / Recipient Data:</strong> For data that you feed into your tools (e.g., your leads, customer contacts, or external payloads), you act as the Data Fiduciary/Controller, and we process such data strictly on your instructions as a <strong>Data Processor</strong>.
              </li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">2.</span>
              <span>Information We Collect</span>
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 border-b border-slate-800 text-slate-200">
                    <th className="p-3.5 font-semibold">Category</th>
                    <th className="p-3.5 font-semibold">What It Includes</th>
                    <th className="p-3.5 font-semibold">Purpose &amp; Legal Basis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-slate-950/60">
                  <tr>
                    <td className="p-3.5 font-bold text-white">Account Details</td>
                    <td className="p-3.5">
                      Name, email address, user ID (managed securely via Clerk authentication; <strong>we do not store your passwords on our servers</strong>).
                    </td>
                    <td className="p-3.5 text-slate-400">
                      To create and secure your user account, verify identity, and communicate service updates.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-white">Tool Configuration</td>
                    <td className="p-3.5">
                      Tool names, system instructions, prompts, webhook URLs, external API endpoint URLs, headers, environment variables, email templates, and selected Google Sheet IDs.
                    </td>
                    <td className="p-3.5 text-slate-400">
                      To configure, execute, and govern your tools according to your specifications.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-white">Webhook &amp; Input Data</td>
                    <td className="p-3.5">
                      Data and payloads received via a tool&apos;s dedicated inbound webhook endpoint or entered manually into form fields (e.g., recipient names, inquiry details, contact data).
                    </td>
                    <td className="p-3.5 text-slate-400">
                      To supply necessary context for AI prompt generation and execute configured actions.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-white">AI Prompts &amp; Outputs</td>
                    <td className="p-3.5">
                      Contextual prompts sent to AI model APIs and the generated text/code returned.
                    </td>
                    <td className="p-3.5 text-slate-400">
                      To produce the intended automation output.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-white">Email Data</td>
                    <td className="p-3.5">
                      Recipient email addresses, subject line, message body, and delivery dispatch status.
                    </td>
                    <td className="p-3.5 text-slate-400">
                      To dispatch notification and report emails configured in your tool instances.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-white">Google User Data</td>
                    <td className="p-3.5">
                      OAuth access tokens, refresh tokens, and file identifiers for Google Drive (Sheets), granted explicitly via Google OAuth.
                    </td>
                    <td className="p-3.5 text-slate-400">
                      To write rows to selected Google Sheets upon your instruction.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-white">Outgoing API Data</td>
                    <td className="p-3.5">
                      Payloads dispatched to external API endpoints you define, along with status codes and responses.
                    </td>
                    <td className="p-3.5 text-slate-400">
                      To perform scheduled or triggered API integrations.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-white">Technical &amp; Usage Data</td>
                    <td className="p-3.5">
                      IP address, browser type, device information, timestamps, and server request/error logs.
                    </td>
                    <td className="p-3.5 text-slate-400">
                      To maintain platform security, prevent abuse/denial of service, and perform debugging.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-bold text-white">Cookies</td>
                    <td className="p-3.5">
                      Essential authentication and security session cookies managed by Clerk (<code className="text-indigo-300">__session</code>, <code className="text-indigo-300">__client_uat</code>). <strong>We do not use third-party advertising or marketing tracking cookies.</strong>
                    </td>
                    <td className="p-3.5 text-slate-400">
                      To maintain secure user sessions and CSRF protection.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong>Notice Regarding Payment &amp; Sensitive Data:</strong> The Service is currently operating in free beta; <strong>we do not collect or store credit card, debit card, or banking credentials</strong>. Furthermore, we do not knowingly collect sensitive personal data such as government identity numbers (Aadhaar, PAN), biometric data, or health records. Please do not input sensitive personal data into your tools.
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">3.</span>
              <span>How We Use Your Information</span>
            </h2>
            <p>We process personal information only for legitimate business purposes:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
              <li>To provide, operate, maintain, and execute the automated tools and actions you configure;</li>
              <li>To authenticate user identity, prevent unauthorized access, and detect fraudulent or malicious activity;</li>
              <li>To diagnose server errors, resolve technical issues, and improve platform reliability;</li>
              <li>To dispatch essential service notifications, including security alerts, quota notices, and policy revisions; and</li>
              <li>To comply with applicable statutory and regulatory obligations under Indian law.</li>
            </ul>
            <p className="font-semibold text-emerald-400">
              We do NOT sell personal data, and we do NOT use personal data or tool inputs for advertising.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">4.</span>
              <span>Google User Data &amp; Permissions</span>
            </h2>
            <p>
              Custom AI Tools offers an optional Google Drive integration. We request only the single minimal scope necessary to power the Google Drive Picker feature on Google&apos;s OAuth consent screen:
            </p>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 border-b border-slate-800 text-slate-200">
                    <th className="p-3.5 font-semibold">Permission Scope</th>
                    <th className="p-3.5 font-semibold">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-slate-950/60">
                  <tr>
                    <td className="p-3.5 font-mono text-indigo-300">
                      https://www.googleapis.com/auth/drive.file
                    </td>
                    <td className="p-3.5 text-slate-300">
                      Allows you to select specific spreadsheets using Google Drive Picker, granting the Service access <strong>strictly to the individual files you choose</strong>, with no broad Drive access.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
              <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>Protection &amp; Handling of Google Data</span>
              </h3>
              <ul className="list-disc pl-5 space-y-2 text-xs text-slate-300">
                <li>
                  <strong>Granular Access Only:</strong> We access only the specific Google Sheets you explicitly connect via Google Drive Picker. We cannot view, access, or browse other files in your Google Drive.
                </li>
                <li>
                  <strong>Encrypted Token Storage:</strong> Google OAuth access and refresh tokens are stored in our secure database with encryption at rest and access-restricted controls.
                </li>
                <li>
                  <strong>No Secondary Use or Advertising:</strong> We do not sell Google user data, use Google data for advertising, or share Google data with third-party data brokers.
                </li>
                <li>
                  <strong>No AI Model Training on Google Data:</strong> <span className="text-emerald-300 font-semibold">We do NOT use Google user data to train, fine-tune, or improve generalized artificial intelligence or machine learning models.</span>
                </li>
                <li>
                  <strong>Human Access Restrictions:</strong> Our team members do not inspect your Google user data unless you provide explicit consent for troubleshooting, it is strictly required to resolve security/abuse incidents, or we are compelled by applicable law.
                </li>
                <li>
                  <strong>Limited Use Compliance:</strong> Custom AI Tools&apos; use and transfer to any other app of information received from Google APIs adheres strictly to the{' '}
                  <a
                    href="https://developers.google.com/terms/api-services-user-data-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-400 hover:underline inline-flex items-center gap-1 font-semibold"
                  >
                    <span>Google API Services User Data Policy</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>, including the <strong>Limited Use</strong> requirements.
                </li>
              </ul>
            </div>

            <p className="text-xs text-slate-400">
              <strong>Revoking Google Permissions:</strong> You can withdraw our access to your Google account at any time via{' '}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-400 hover:underline font-medium"
              >
                Google Account Security Permissions
              </a>. Upon revocation, any tool instances relying on Google permissions will halt, and stored tokens will be deleted.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">5.</span>
              <span>How Artificial Intelligence (AI) Is Used</span>
            </h2>
            <p>
              When your automated tools run, the Service transmits the tool prompt instructions and relevant input/webhook parameters to enterprise AI model providers (including <strong>Google Gemini API</strong>, <strong>Groq</strong>, and <strong>OpenAI</strong>) via encrypted API requests:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
              <li>
                <strong>No Training on Customer Data:</strong> Under their standard enterprise API terms, these AI providers do not use data submitted via API endpoints to train their foundation models.
              </li>
              <li>
                <strong>No Internal Training:</strong> We do not use your proprietary inputs, tool prompts, or outputs to train our own foundation models.
              </li>
              <li>
                <strong>Human Oversight:</strong> AI outputs may occasionally contain inaccuracies. We do not make automated legal or financial determinations regarding individuals without human oversight. You maintain responsibility for reviewing tool prompts and outputs.
              </li>
            </ul>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">6.</span>
              <span>Service Providers and Third Parties</span>
            </h2>
            <p>We share information only with trusted service providers necessary to deliver the Service:</p>
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 border-b border-slate-800 text-slate-200">
                    <th className="p-3 font-semibold">Provider</th>
                    <th className="p-3 font-semibold">Purpose</th>
                    <th className="p-3 font-semibold">Data Handled</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-slate-950/60">
                  <tr>
                    <td className="p-3 font-bold text-white">Clerk</td>
                    <td className="p-3">Secure authentication and session identity management</td>
                    <td className="p-3 text-slate-400">Name, email address, session tokens (passwords managed securely by Clerk)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-white">Google APIs</td>
                    <td className="p-3">Drive Picker and Sheets API</td>
                    <td className="p-3 text-slate-400">OAuth tokens and spreadsheet rows</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-white">AI Model Providers (Gemini, Groq, OpenAI)</td>
                    <td className="p-3">Natural language processing, task parsing, schema inference</td>
                    <td className="p-3 text-slate-400">Tool instructions, prompts, and input parameters</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-white">Cloud Hosting &amp; PostgreSQL</td>
                    <td className="p-3">Secure application infrastructure and database hosting</td>
                    <td className="p-3 text-slate-400">Application configuration data and execution history</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-white">Your Configured Endpoints</td>
                    <td className="p-3">Receiving HTTP requests you configure in your tool definitions</td>
                    <td className="p-3 text-slate-400">Payloads you define</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-400">
              We do not engage third-party behavioral analytics, pixel tracking, or advertising networks.
            </p>
          </section>

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">7.</span>
              <span>Data Retention and Deletion</span>
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
              <li>
                <strong>Account Information:</strong> Retained as long as your account remains active. Deleted within thirty (30) days following an account deletion request.
              </li>
              <li>
                <strong>Tool Configurations:</strong> Retained until you delete the individual tool or close your account.
              </li>
              <li>
                <strong>Webhook Logs &amp; Tool Run Outputs:</strong> Stored for a rolling period of <strong>30 days</strong> to allow you to review execution history, inspect responses, and debug automation workflows, after which they are permanently purged.
              </li>
              <li>
                <strong>System Logs:</strong> Kept for <strong>30 days</strong> for network security, rate limiting, and debugging.
              </li>
              <li>
                <strong>Account Deletion:</strong> You may request complete account and data deletion at any time by emailing{' '}
                <a href="mailto:narainad308@gmail.com" className="text-indigo-400 hover:underline">
                  narainad308@gmail.com
                </a>. If your account remains inactive for twelve (12) consecutive months, we will notify you before archiving or removing inactive data.
              </li>
            </ul>
          </section>

          {/* Section 8 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">8.</span>
              <span>Security Measures</span>
            </h2>
            <p>We implement multi-layered technical and organizational safeguards:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
              <li><strong>Encryption in Transit:</strong> All traffic between your browser, our servers, and third-party APIs is encrypted using modern Transport Layer Security (HTTPS/TLS).</li>
              <li><strong>Encryption at Rest:</strong> Sensitive credentials, OAuth tokens, and application secrets are stored with encryption at rest and strict environment isolation.</li>
              <li><strong>Inbound Webhook Security:</strong> Unique per-instance webhook URLs and idempotency tracking prevent duplicate executions and replay attacks.</li>
              <li><strong>Access Control:</strong> Database and administrative access is restricted to authorized personnel on a strict need-to-know basis.</li>
            </ul>
          </section>

          {/* Section 9 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">9.</span>
              <span>Data About Other People You Provide</span>
            </h2>
            <p>
              If your automated tools process personal data concerning third parties (e.g., your customers, leads, or team members), you are responsible for ensuring that you hold a valid legal basis or consent under applicable data protection laws to collect and transmit their details to the Service.
            </p>
          </section>

          {/* Section 10 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">10.</span>
              <span>Your Rights (India DPDP Act, 2023 &amp; GDPR)</span>
            </h2>
            <p>
              Under <strong>India&apos;s Digital Personal Data Protection Act, 2023 (DPDP Act)</strong> and applicable international regulations (such as GDPR where applicable), you have the right to:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-300">
              <li>Request access to and a summary of your personal data processed by us;</li>
              <li>Request correction, completion, or updating of inaccurate data;</li>
              <li>Request erasure of your personal data;</li>
              <li>Withdraw your consent at any time; and</li>
              <li>Nominate an authorized representative to exercise rights on your behalf in the event of death or incapacity.</li>
            </ul>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-1.5 mt-3">
              <p className="font-bold text-white uppercase tracking-wider text-[11px]">Grievance Officer Contact Details</p>
              <p>Name: <strong>Narayan dewasi</strong></p>
              <p>Entity: <strong>BodhixTech</strong></p>
              <p>Address: <strong>Jaipur, Rajasthan, India</strong></p>
              <p>
                Email:{' '}
                <a href="mailto:narainad308@gmail.com" className="text-indigo-400 hover:underline">
                  narainad308@gmail.com
                </a>
              </p>
              <p className="text-slate-400 pt-1">
                We respond to verified inquiries within thirty (30) days. You also hold the right to lodge a complaint with the Data Protection Board of India if your grievance is not resolved satisfactorily.
              </p>
            </div>
          </section>

          {/* Section 11 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">11.</span>
              <span>Children&apos;s Privacy</span>
            </h2>
            <p>
              The Service is intended strictly for individuals aged 18 and older. We do not knowingly solicit or collect personal information from minors. If you believe a minor has provided us with personal information, please contact us immediately, and we will promptly delete the data.
            </p>
          </section>

          {/* Section 12 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">12.</span>
              <span>Cookies and Tracking Technologies</span>
            </h2>
            <p>
              We use only <strong>essential session and authentication cookies</strong> powered by our authentication infrastructure (Clerk). These cookies are strictly necessary to authenticate your identity, prevent CSRF attacks, and maintain session continuity. <strong>We do not use tracking, advertising, or profiling cookies.</strong>
            </p>
          </section>

          {/* Section 13 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">13.</span>
              <span>Policy Updates</span>
            </h2>
            <p>
              We may update this Privacy Policy from time to time to reflect operational or legal changes. The revised policy will be posted on this page with an updated &quot;Last updated&quot; date. If we introduce substantial changes affecting Google user data handling or core data processing purposes, we will notify you via email or platform announcement.
            </p>
          </section>

          {/* Section 14 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">14.</span>
              <span>Contact Information</span>
            </h2>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-1">
              <p className="font-bold text-white">BodhixTech</p>
              <p>Operator: Narayan dewasi</p>
              <p>Address: Jaipur, Rajasthan, India</p>
              <p>
                Email:{' '}
                <a href="mailto:narainad308@gmail.com" className="text-indigo-400 hover:underline">
                  narainad308@gmail.com
                </a>
              </p>
              <p>
                Website:{' '}
                <a href="https://customaitools.bodhixtech.in" className="text-indigo-400 hover:underline">
                  https://customaitools.bodhixtech.in
                </a>
              </p>
            </div>
          </section>
        </div>

        {/* Bottom Footer Navigation */}
        <div className="pt-8 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <p>© 2026 {COMPANY_NAME}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/terms-and-conditions" className="hover:text-slate-300 transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link href="/" className="hover:text-slate-300 transition-colors">
              Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
