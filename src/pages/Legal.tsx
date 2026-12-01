import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface LegalProps {
  type: 'terms' | 'privacy';
}

const terms = [
  {
    title: 'Acceptance of terms',
    body: 'By creating an account or using Trackaa, you agree to these Terms of Service. If you do not agree, please do not use the service. Trackaa is operated by Mahesi Digital (“we”, “us”).',
  },
  {
    title: 'Your account',
    body: 'You are responsible for keeping your login credentials secure and for all activity under your account. You must provide accurate information when registering and must be at least 16 years old to use Trackaa.',
  },
  {
    title: 'Permitted use',
    body: 'You may use Trackaa to organize and manage your startup’s work. You must not use it to store unlawful material, infringe others’ rights, disrupt the service, or attempt to gain unauthorized access to other accounts.',
  },
  {
    title: 'Your content',
    body: 'You retain ownership of the tasks, notes, documents, links, financial records and other content you add. You grant us a limited licence to store and process that content solely to provide and maintain the service.',
  },
  {
    title: 'Subscriptions',
    body: 'Paid plans are billed in advance on a monthly or annual basis. Prices are shown in the product before purchase. You may cancel at any time; access continues until the end of the period already paid for.',
  },
  {
    title: 'Availability and changes',
    body: 'We aim to keep Trackaa available but do not guarantee uninterrupted service. We may add, change or remove features and will update these terms when material changes occur.',
  },
  {
    title: 'Limitation of liability',
    body: 'Trackaa is provided “as is”. To the maximum extent permitted by law, Mahesi Digital is not liable for indirect or consequential losses, including lost profits or data, arising from use of the service.',
  },
  {
    title: 'Contact',
    body: 'Questions about these terms can be sent to legal@mahesidigital.com.',
  },
];

const privacy = [
  {
    title: 'Information we collect',
    body: 'We collect the details you give us when you register or use Trackaa: your name, email address, profile photo, and the content you create inside the workspace (tasks, milestones, notes, files, messages and financial entries).',
  },
  {
    title: 'How we use it',
    body: 'We use this information to authenticate you, store and display your workspace, sync your data across devices, and provide support. We do not sell your personal information.',
  },
  {
    title: 'Storage and authentication',
    body: 'Trackaa uses Supabase for authentication and data storage. Your workspace is stored against your user account and protected by row-level access controls so other users cannot read it.',
  },
  {
    title: 'Cookies and sessions',
    body: 'We use a session token issued by Supabase Auth to keep you signed in. We do not use advertising or tracking cookies.',
  },
  {
    title: 'Sharing',
    body: 'We share data only with the infrastructure providers that run the service (such as Supabase and Vercel) and only as needed to operate Trackaa. We may disclose information if required by law.',
  },
  {
    title: 'Retention and deletion',
    body: 'Your workspace remains stored while your account is active. You may request deletion of your account and associated data by contacting us; we will remove it unless we are legally required to retain it.',
  },
  {
    title: 'Security',
    body: 'We use HTTPS, access controls and least-privilege configuration to protect your information. No system is perfectly secure, so please use a strong, unique password.',
  },
  {
    title: 'Your rights',
    body: 'You may request access to, correction of, or deletion of your personal information, and you may object to processing, by emailing privacy@mahesidigital.com.',
  },
  {
    title: 'Children',
    body: 'Trackaa is not intended for children under 16. We do not knowingly collect personal information from them.',
  },
  {
    title: 'Changes and contact',
    body: 'We may update this policy from time to time. The latest version is always available here. For privacy questions, email privacy@mahesidigital.com.',
  },
];

export const Legal: React.FC<LegalProps> = ({ type }) => {
  const isTerms = type === 'terms';
  const sections = isTerms ? terms : privacy;

  return (
    <div className="min-h-screen bg-white dark:bg-[#191919] px-5 sm:px-8 py-10 sm:py-16">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/auth"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F5E5B] dark:text-[#B8B8B6] hover:text-[#191919] dark:hover:text-white mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to sign in
        </Link>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#191919] dark:text-white">
          {isTerms ? 'Terms of Service' : 'Privacy Policy'}
        </h1>
        <p className="mt-2 text-sm text-[#5F5E5B] dark:text-[#B8B8B6]">
          Last updated 1 December 2026 · Mahesi Digital
        </p>

        <div className="mt-10 space-y-8">
          {sections.map(section => (
            <section key={section.title}>
              <h2 className="text-base font-semibold text-[#191919] dark:text-white">
                {section.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5F5E5B] dark:text-[#B8B8B6]">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-[#E7E7E4] dark:border-[#303030] flex items-center gap-5 text-xs">
          <Link to={isTerms ? '/privacy' : '/terms'} className="font-semibold text-[#047857] dark:text-[#34D399] hover:underline">
            {isTerms ? 'Read the Privacy Policy' : 'Read the Terms of Service'}
          </Link>
          <span className="text-[#7A7976]">© 2026 Mahesi Digital</span>
        </div>
      </div>
    </div>
  );
};
