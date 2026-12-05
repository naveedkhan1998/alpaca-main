import { Helmet } from '@dr.pogodin/react-helmet';
import { useLocation } from 'react-router-dom';

const PUBLIC_META: Record<string, { title: string; description: string }> = {
  '/app/login': {
    title: 'Sign In',
    description:
      'Sign in to Alpaca Main to create custom watchlists, explore historical charts, and stream live market data.',
  },
  '/app/privacy': {
    title: 'Privacy Policy',
    description:
      'Learn how the open-source Alpaca Main application handles data in the public demo and when self-hosted.',
  },
  '/app/terms': {
    title: 'Terms of Use',
    description:
      'Terms of use for Alpaca Main, an MIT-licensed open-source Alpaca API starter and market data platform.',
  },
  '/app/contact': {
    title: 'Contact',
    description:
      'Get in touch regarding Alpaca Main, open-source contributions, bug reports, or collaboration.',
  },
};

const PRIVATE_PREFIXES = [
  '/app/accounts',
  '/app/profile',
  '/app/instruments',
  '/app/graphs',
  '/app/watchlists',
];

export function RouteSEO() {
  const { pathname } = useLocation();
  const isPrivate = PRIVATE_PREFIXES.some(
    prefix => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  const meta = PUBLIC_META[pathname];

  if (isPrivate) {
    return (
      <Helmet>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>
    );
  }

  if (meta) {
    const fullTitle = `${meta.title} | Alpaca Main`;
    return (
      <Helmet>
        <title>{meta.title}</title>
        <meta name="description" content={meta.description} />
        <meta property="og:title" content={fullTitle} />
        <meta property="og:description" content={meta.description} />
        <meta name="twitter:title" content={fullTitle} />
        <meta name="twitter:description" content={meta.description} />
      </Helmet>
    );
  }

  return null;
}
