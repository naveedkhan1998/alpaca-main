import {
  PageLayout,
  PageHeader,
  PageSubHeader,
  PageContent,
} from '@/components/PageLayout';
import {
  FileCode,
  Server,
  KeyRound,
  Scale,
  Users,
  AlertCircle,
} from 'lucide-react';

const TermsPage = () => {
  const sections = [
    {
      icon: FileCode,
      title: 'Project Scope',
      content: [
        'Alpaca API Wrapper is an open-source toolkit for building market data workflows and trading experiments',
        'The maintainers do not operate a hosted brokerage, managed service, or financial product',
        'Use is intended for developers who understand self-hosting and Alpaca API integration requirements',
        'You must comply with Alpaca Markets terms and all applicable market and data regulations',
      ],
    },
    {
      icon: Server,
      title: 'Self-Hosted Responsibility',
      content: [
        'You are solely responsible for provisioning infrastructure (Docker, databases, credentials, networking)',
        'Validate the behaviour of any automation or strategy before using it with live funds',
        'Monitor your deployment, backups, and access controls to keep systems healthy and secure',
        'Review Alpaca rate limits and execution rules before enabling live or paper trading',
      ],
    },
    {
      icon: AlertCircle,
      title: 'Risk Disclosure',
      content: [
        'Trading and algorithmic execution carry significant financial risk and operational complexity',
        'Historical performance, backtests, or demo environments do not guarantee future results',
        'Integration bugs, infrastructure outages, or third-party API changes can produce unexpected outcomes',
        'You are fully responsible for the financial and compliance impact of any strategy you run',
      ],
    },
    {
      icon: KeyRound,
      title: 'Credentials & Data',
      content: [
        'API keys live in your `.envs/.env` files and are never transmitted to the maintainers by default',
        'Review and harden any secrets management or logging before deploying to shared environments',
        'Cache, watchlist, and analytics data remain within the infrastructure you operate',
        'Scrub credentials and private data from bug reports, issues, and community discussions',
      ],
    },
    {
      icon: Scale,
      title: 'Acceptable Use & Compliance',
      content: [
        'Use the project in accordance with applicable laws, exchange rules, and Alpaca API policies',
        'Do not employ the software for market manipulation, data scraping beyond permitted scope, or unlawful activity',
        'Provide clear disclosure if you redistribute the project as part of a commercial product or service',
        'Respect third-party licenses and intellectual property contained within the repository and dependencies',
      ],
    },
    {
      icon: Users,
      title: 'Contributions & Community',
      content: [
        "By contributing code you agree that submissions are licensed under the project's MIT License",
        'Follow the development workflow, testing practices, and code style documented in the README',
        'Do not submit malicious, harmful, or unlicensed code or data to the repository',
        'The maintainers may review, modify, or decline contributions at their discretion',
      ],
    },
  ];

  return (
    <PageLayout
      header={<PageHeader>Terms of Service</PageHeader>}
      subheader={
        <PageSubHeader>
          These terms apply to your use of the Alpaca API Wrapper codebase,
          documentation, and sample workflows. Self-hosting the project implies
          you accept the responsibilities described below.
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
            These Terms of Service govern your use of the Alpaca API Wrapper
            project, documentation, and example workflows. Installing or running
            the code base means you understand these terms and accept
            responsibility for how you deploy it.
          </p>
        </div>

        {/* Important Notice */}
        <div className="rounded-none border border-border/80 border-l-2 border-l-rose-500 bg-background p-4">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-rose-600 dark:text-rose-400" />
            <div>
              <h3 className="mb-1.5 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                Important Notice
              </h3>
              <p className="font-mono text-xs leading-relaxed text-muted-foreground">
                This repository is offered for educational and self-hosted use
                only. It is not a brokerage account, trading venue, or managed
                service, and the maintainers cannot monitor how you deploy it.
                Review the Alpaca Markets Terms of Service and consult qualified
                legal or financial advisors before operating any strategy in
                production.
              </p>
            </div>
          </div>
        </div>

        {/* Terms Sections */}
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

        {/* Additional Terms */}
        <div className="space-y-5 rounded-none border border-border/80 bg-background p-5">
          <div>
            <h3 className="mb-1.5 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
              No Financial Advice
            </h3>
            <p className="font-mono text-xs leading-relaxed text-muted-foreground">
              The Alpaca API Wrapper and its documentation are provided for
              technical reference. Nothing in this project constitutes
              investment, trading, or legal advice. You are responsible for
              verifying strategies, managing risk, and complying with all laws
              before deploying automation with live or paper capital.
            </p>
          </div>
          <div className="border-t border-border/60 pt-4">
            <h3 className="mb-1.5 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
              Third-Party Services
            </h3>
            <p className="font-mono text-xs leading-relaxed text-muted-foreground">
              The project depends on third-party services such as Alpaca API,
              Redis, PostgreSQL, and Docker. Those services are governed by
              their own agreements and may change without notice. Ensure you
              review and accept those terms separately before integrating them
              into your environment.
            </p>
          </div>
          <div className="border-t border-border/60 pt-4">
            <h3 className="mb-1.5 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
              Limitation of Liability & Warranty
            </h3>
            <p className="font-mono text-xs leading-relaxed text-muted-foreground">
              The software is provided &quot;as is&quot; without warranty of any
              kind. To the maximum extent permitted by law, the maintainers and
              contributors are not liable for any direct, indirect, incidental,
              special, consequential, or punitive damages arising from your use
              of the project, including trading losses or service outages.
            </p>
          </div>
          <div className="border-t border-border/60 pt-4">
            <h3 className="mb-1.5 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
              Changes to These Terms
            </h3>
            <p className="font-mono text-xs leading-relaxed text-muted-foreground">
              These Terms may evolve as the project grows. Material changes will
              be noted in the repository documentation. Continued use of the
              project after updates constitutes acceptance of the revised Terms.
            </p>
          </div>
          <div className="border-t border-border/60 pt-4">
            <h3 className="mb-1.5 font-mono text-xs font-bold uppercase tracking-wider text-foreground">
              Contact Us
            </h3>
            <p className="mb-3 font-mono text-xs leading-relaxed text-muted-foreground">
              If you have questions about these Terms or the project, reach out
              to the maintainers:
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
        </div>
      </PageContent>
    </PageLayout>
  );
};

export default TermsPage;
