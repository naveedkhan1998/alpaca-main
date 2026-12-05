import {
  PageLayout,
  PageHeader,
  PageSubHeader,
  PageContent,
} from '@/components/PageLayout';
import {
  Server,
  KeyRound,
  FileText,
  BarChart3,
  Globe2,
  ShieldCheck,
} from 'lucide-react';

const PrivacyPage = () => {
  const sections = [
    {
      icon: Server,
      title: 'Self-Hosted Scope',
      content: [
        'Alpaca API Wrapper is distributed as open-source software; the maintainers do not run a hosted service',
        'Any personal or financial data remains within the infrastructure you deploy (Docker, databases, cloud, etc.)',
        'Default setup keeps services on your local machine or private network',
        'Remove the project if you are unable to maintain the responsibilities that come with self-hosting',
      ],
    },
    {
      icon: KeyRound,
      title: 'Credentials & Session Data',
      content: [
        'API keys and secrets live in `.envs/.env` files or environment variables you control',
        "Login tokens and feature flags may be stored in your browser's local storage to support the UI",
        'Secrets are never transmitted to the maintainers or shared upstream by default',
        'Scrub credentials before submitting bug reports, screenshots, or logs to the community',
      ],
    },
    {
      icon: FileText,
      title: 'Logs & Diagnostics',
      content: [
        'Application logs, database dumps, and Celery task data stay on the hosts you operate',
        'There is no built-in log shipping, cloud backup, or remote monitoring provided by the maintainers',
        'Configure retention, masking, and rotation for any sensitive audit trails you create',
        'Before sharing diagnostic bundles, review and redact personal or regulated information',
      ],
    },
    {
      icon: BarChart3,
      title: 'Analytics & Telemetry',
      content: [
        'The project does not enable analytics by default; Google Analytics 4 activates only if you supply `VITE_GA4_MEASUREMENT_ID`',
        'When enabled, usage data such as page views or feature events is sent directly from your deployment to Google',
        "Review Google's terms and obtain any required consents before turning analytics on",
        'Remove or replace the analytics integration if it conflicts with your compliance requirements',
      ],
    },
    {
      icon: Globe2,
      title: 'Third-Party Services',
      content: [
        'Connecting to the Alpaca API or other brokerages sends data governed by their respective privacy policies',
        'You are responsible for configuring webhook URLs, data feeds, and integrations that touch external systems',
        'Monitor updates to third-party terms, rate limits, and retention policies that may affect your deployment',
        'Ensure you have authority to process data retrieved from external APIs before storing or redistributing it',
      ],
    },
    {
      icon: ShieldCheck,
      title: 'Your Privacy Responsibilities',
      content: [
        'If you host this project for others, publish your own privacy notice that reflects your deployment choices',
        'Comply with regional data laws (GDPR, CCPA, etc.) that apply to your users and infrastructure',
        'Regularly audit custom code, dependencies, and contributions for security and privacy implications',
        'Document data flows and access controls so stakeholders know how information is handled',
      ],
    },
  ];

  return (
    <PageLayout
      header={<PageHeader>Privacy Policy</PageHeader>}
      subheader={
        <PageSubHeader>
          This policy describes how the open-source Alpaca API Wrapper handles
          data by default and what changes when you self-host or extend the
          project.
        </PageSubHeader>
      }
      variant="clean"
    >
      <PageContent className="space-y-4">
        {/* Last Updated */}
        <div className="rounded-none border border-border/80 bg-background p-4">
          <p className="font-mono text-[11px] text-muted-foreground">
            <strong className="uppercase tracking-wider text-foreground">
              Last Updated:
            </strong>{' '}
            October 25, 2025
          </p>
          <p className="mt-1.5 font-mono text-xs leading-relaxed text-muted-foreground">
            This Privacy Policy outlines the information practices of the Alpaca
            API Wrapper repository and sample applications. Because you run the
            stack yourself, you control what data is collected, transmitted, or
            retained.
          </p>
        </div>

        {/* Privacy Sections */}
        <div className="grid gap-4 md:grid-cols-2">
          {sections.map((section, index) => (
            <div
              key={index}
              className="rounded-none border border-border/80 bg-background"
            >
              <div className="flex items-center gap-2.5 border-b border-border/80 px-4 py-2.5">
                <section.icon className="h-3.5 w-3.5 text-muted-foreground" />
                <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                  {section.title}
                </h2>
              </div>
              <div className="p-4">
                <ul className="space-y-2.5">
                  {section.content.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 font-mono text-xs leading-relaxed"
                    >
                      <span className="mt-1.5 h-1 w-1 flex-shrink-0 bg-foreground" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Contact Section */}
        <div className="rounded-none border border-border/80 bg-background p-5">
          <h3 className="mb-2 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
            Planning a Production Deployment?
          </h3>
          <p className="mb-4 font-mono text-xs leading-relaxed text-muted-foreground">
            Review the README and infrastructure docs for guidance on securing
            Docker services, databases, and secrets management. Adapt this
            policy to match your environment before onboarding teammates or end
            users.
          </p>
          <div className="flex flex-col gap-1.5 font-mono text-xs">
            <p>
              <strong className="uppercase tracking-wider text-foreground">
                Email:
              </strong>{' '}
              <a
                href="mailto:contact@mnaveedk.com"
                className="text-foreground underline underline-offset-4 hover:text-muted-foreground"
              >
                contact@mnaveedk.com
              </a>
            </p>
            <p>
              <strong className="uppercase tracking-wider text-foreground">
                Support:
              </strong>{' '}
              <a
                href="/contact"
                className="text-foreground underline underline-offset-4 hover:text-muted-foreground"
              >
                Contact Support
              </a>
            </p>
          </div>
        </div>
      </PageContent>
    </PageLayout>
  );
};

export default PrivacyPage;
