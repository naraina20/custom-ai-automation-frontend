import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Scale, FileText, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';
import { COMPANY_NAME } from '@/config/site';

export const metadata: Metadata = {
  title: `Terms and Conditions | ${COMPANY_NAME}`,
  description: `Terms and Conditions for ${COMPANY_NAME} Custom AI Tools platform. Governs usage of automation workflows, AI generation, Google integrations, and API dispatches.`,
};

export default function TermsAndConditionsPage() {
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
                Legal &amp; Compliance
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3 text-xs">
            <Link
              href="/privacy-policy"
              className="px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
            >
              Privacy Policy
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono">
            <Scale className="w-3.5 h-3.5" />
            <span>Binding Legal Agreement</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Terms and Conditions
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
        <div className="space-y-8 text-sm text-slate-300 leading-relaxed">
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">1.</span>
              <span>Acceptance and Eligibility</span>
            </h2>
            <p>
              These Terms and Conditions (&quot;Terms&quot;) govern your access to and use of Custom AI Tools at{' '}
              <a href="https://customaitools.bodhixtech.in" className="text-indigo-400 hover:underline">
                https://customaitools.bodhixtech.in
              </a>{' '}
              (&quot;the Service&quot;), operated by <strong>BodhixTech (Narayan dewasi)</strong> (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;).
              By creating an account, accessing, or using the Service, you agree to be bound by these Terms and by our Privacy Policy.
              If you do not agree to these Terms, you must not use the Service.
            </p>
            <p>
              You must be at least 18 years old and legally competent to enter into a binding contract under Indian law.
              If you use the Service on behalf of an organization or business entity, you confirm that you have the full authority to bind that entity to these Terms.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">2.</span>
              <span>The Service</span>
            </h2>
            <p>
              Custom AI Tools is an autonomous agentic platform that allows users to create, configure, govern, and deploy custom automation &quot;tools&quot;.
              A tool receives data via dedicated inbound webhook endpoints or manual form inputs, processes and generates structured content using artificial intelligence, and executes user-configured actions, including:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
              <li>Sending transactional emails and notifications (via SMTP or system notification mailer);</li>
              <li>Reading and writing rows to Google Sheets (authorized via Google Drive Picker);</li>
              <li>Dispatching outgoing HTTP API requests with user-defined payloads; and</li>
              <li>Human-in-the-loop (HITL) gatekeeper review and safety approvals.</li>
            </ul>
            <p className="text-xs text-amber-300/90 bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl">
              <strong>Beta Status:</strong> The Service is currently provided in beta and may change, be improved, or be temporarily interrupted at any time. We reserve the right to add, alter, or discontinue features with reasonable notice where practicable.
            </p>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">3.</span>
              <span>Your Account and Security</span>
            </h2>
            <p>
              Authentication on the Service is managed securely through our authentication provider, Clerk. You are responsible for maintaining the confidentiality of your login credentials, dedicated inbound webhook URLs, API keys, and connected Google authorization tokens.
            </p>
            <p>
              You are solely responsible for all activities and automations initiated through your account and your deployed tool instances. If you suspect any unauthorized access, compromised webhook URLs, or security breach, you must notify us promptly at{' '}
              <a href="mailto:narainad308@gmail.com" className="text-indigo-400 hover:underline">
                narainad308@gmail.com
              </a>.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">4.</span>
              <span>Your Tools and Your Data</span>
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-slate-300">
              <li>
                <strong>Ownership:</strong> You retain full ownership of the data, inputs, files, and prompts you send to the Service. You grant us a limited, non-exclusive license to process and transmit this data solely to run your tools and provide the Service as configured by you.
              </li>
              <li>
                <strong>Consents and Authorizations:</strong> You represent and warrant that you hold all necessary legal rights, permissions, and consents required to upload, process, and transmit data to us, to the AI providers, and to Google, including proper consent from individuals whose email addresses or personal information you process.
              </li>
              <li>
                <strong>Compliance Responsibility:</strong> You are solely responsible for the content your tools generate and transmit, the external API endpoints you call, and full compliance with all applicable laws, including data privacy legislation (such as India&apos;s Digital Personal Data Protection Act, 2023) and anti-spam regulations.
              </li>
              <li>
                <strong>Sensitive Data Prohibition:</strong> You must not send or process highly sensitive data, including government identification numbers (e.g., Aadhaar, PAN), payment card details, bank account credentials, or protected health records through the Service.
              </li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">5.</span>
              <span>Acceptable Use</span>
            </h2>
            <p>You agree not to use the Service, directly or indirectly, to:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
              <li>Dispatch spam, unsolicited marketing messages, phishing emails, or deceptive correspondence;</li>
              <li>Generate malicious code, malware, or content facilitating cyber attacks, unauthorized scanning, fraud, or impersonation;</li>
              <li>Violate any local, national, or international law, regulation, or third-party intellectual property or privacy right;</li>
              <li>Produce harassing, hateful, discriminatory, sexually explicit, or otherwise unlawful material;</li>
              <li>Transmit requests to external APIs or webhook endpoints without authorization from the target system owner;</li>
              <li>Reverse engineer, decompile, probe, or attempt to circumvent security controls or rate limits of the Service; or</li>
              <li>Violate the terms of service of connected third-party providers, including the Google APIs Terms of Service or AI provider policies.</li>
            </ul>
            <p className="text-xs text-slate-400">
              We reserve the right to remove non-compliant content, disable webhook endpoints, or suspend tool instances that breach these rules.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">6.</span>
              <span>AI-Generated Content</span>
            </h2>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <p>
                <strong>Nature of AI Outputs:</strong> Output generated by artificial intelligence models may occasionally contain inaccuracies, hallucinations, biases, or incomplete information. Content generated by AI is intended for informational and operational automation purposes and <strong>does not constitute professional, statutory, legal, financial, or medical advice</strong>.
              </p>
              <p>
                <strong>Human Oversight:</strong> You are responsible for reviewing, validating, and testing tool prompts and generated outputs before relying on them or sending them to third parties.
              </p>
              <p>
                <strong>Ownership of Outputs:</strong> As between you and us, you own the outputs generated by your tools, subject to the underlying terms of the AI provider and the rights of any third party in the input materials.
              </p>
            </div>
          </section>

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">7.</span>
              <span>Automated Actions &amp; Webhooks</span>
            </h2>
            <p>
              When you deploy a tool, you authorize the Service to automatically execute the actions you configured (e.g., dispatching an email, creating a spreadsheet entry, or calling an API endpoint) upon receiving a trigger payload or manual execution command.
            </p>
            <p>
              Because automated actions execute in real-time and often cannot be undone, you should thoroughly test your tools before connecting them to live production systems. You must protect your unique inbound webhook endpoints from unintended disclosure.
            </p>
          </section>

          {/* Section 8 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">8.</span>
              <span>Google and Third-Party Integrations</span>
            </h2>
            <p>
              The Service integrates with third-party platforms, including Google Drive (Google Drive Picker) and Google Sheets. Your use of these services is governed by Google&apos;s terms, including the{' '}
              <a
                href="https://developers.google.com/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-400 hover:underline inline-flex items-center gap-1"
              >
                <span>Google APIs Terms of Service</span>
                <ExternalLink className="w-3 h-3" />
              </a>{' '}
              and the{' '}
              <a
                href="https://developers.google.com/terms/api-services-user-data-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-400 hover:underline inline-flex items-center gap-1"
              >
                <span>Google API Services User Data Policy</span>
                <ExternalLink className="w-3 h-3" />
              </a>.
            </p>
            <p>
              You can disconnect your Google account and revoke access permissions at any time directly through your{' '}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-400 hover:underline"
              >
                Google Account Security Permissions
              </a>. We are not responsible for downtime, quota limitations, or policy modifications by third-party providers.
            </p>
          </section>

          {/* Section 9 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">9.</span>
              <span>Intellectual Property</span>
            </h2>
            <p>
              BodhixTech and its licensors retain all right, title, and interest in and to the Service, including software architecture, user interfaces, branding, trademarks, and documentation. We grant you a limited, revocable, non-exclusive, non-transferable license to access and use the Service in accordance with these Terms. You may not license, resell, distribute, or build a competing commercial platform using our proprietary code or designs.
            </p>
          </section>

          {/* Section 10 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">10.</span>
              <span>Fees and Billing</span>
            </h2>
            <p>
              The Service is currently provided <strong>free of charge during the beta period</strong>. We will provide transparent advance notice via email or platform announcements before introducing any paid subscription tiers or pricing changes.
            </p>
          </section>

          {/* Section 11 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">11.</span>
              <span>Disclaimers</span>
            </h2>
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 text-xs leading-relaxed text-slate-400 uppercase font-mono">
              THE SERVICE IS PROVIDED ON AN &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; BASIS WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, OR STATUTORY. TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE DISCLAIM ALL WARRANTIES, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR SECURE, OR THAT AI OUTPUTS OR EMAIL DELIVERIES WILL SUCCEED AT ALL TIMES.
            </div>
          </section>

          {/* Section 12 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">12.</span>
              <span>Limitation of Liability</span>
            </h2>
            <p>
              TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, IN NO EVENT SHALL BODHIXTECH, NARAYAN DEWASI, OR OUR AFFILIATES BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF PROFITS, DATA, USE, GOODWILL, OR BUSINESS INTERRUPTION, ARISING OUT OF OR IN CONNECTION WITH YOUR USE OF THE SERVICE, AI-GENERATED CONTENT, OR THIRD-PARTY OUTAGES.
            </p>
            <p>
              OUR TOTAL AGGREGATE LIABILITY FOR ALL CLAIMS ARISING OUT OF OR RELATING TO THESE TERMS OR THE SERVICE SHALL NOT EXCEED THE TOTAL AMOUNT PAID BY YOU TO US IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM, OR <strong>INR 1,000</strong> IF YOU HAVE ACCESSED THE SERVICE FREE OF CHARGE.
            </p>
          </section>

          {/* Section 13 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">13.</span>
              <span>Indemnification</span>
            </h2>
            <p>
              You agree to defend, indemnify, and hold harmless BodhixTech, Narayan dewasi, and our agents from and against any claims, liabilities, damages, losses, and reasonable legal expenses arising from or related to:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-300">
              <li>Your violation of these Terms or applicable law;</li>
              <li>Your tool configurations, prompts, and webhook data;</li>
              <li>Any content generated or sent by your automated tools; or</li>
              <li>Your infringement of any third party&apos;s intellectual property or privacy rights.</li>
            </ul>
          </section>

          {/* Section 14 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">14.</span>
              <span>Suspension and Termination</span>
            </h2>
            <p>
              You may stop using the Service and request deletion of your account at any time. We may suspend or terminate your account or access to the Service if you materially breach these Terms, create security vulnerabilities, or if required to do so by applicable law.
            </p>
            <p>
              Upon termination, all licenses granted to you will immediately cease, and provisions that by their nature should survive (including Sections 4, 6, 9, 11, 12, 13, and 15) shall continue in effect.
            </p>
          </section>

          {/* Section 15 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">15.</span>
              <span>Governing Law and Dispute Resolution</span>
            </h2>
            <p>
              These Terms and any dispute or claim arising out of or in connection with them shall be governed by and construed in accordance with the <strong>laws of India</strong>.
            </p>
            <p>
              The courts of competent jurisdiction located at <strong>Jaipur, Rajasthan, India</strong> shall have exclusive jurisdiction over any legal proceedings arising under or related to these Terms or the Service.
            </p>
          </section>

          {/* Section 16 */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-indigo-400 font-mono text-base">16.</span>
              <span>Modifications and Contact Information</span>
            </h2>
            <p>
              We may revise these Terms from time to time. Any material changes will be communicated by posting an updated version on the website with a revised &quot;Last updated&quot; date or via email notification. Continued use of the Service following such updates constitutes your acceptance of the revised Terms.
            </p>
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
            <Link href="/privacy-policy" className="hover:text-slate-300 transition-colors">
              Privacy Policy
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
