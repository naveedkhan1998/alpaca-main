import { buildCanonical, getSiteUrl } from '@/lib/site';
import { Helmet } from '@dr.pogodin/react-helmet';
import { useLocation } from 'react-router-dom';

type Props = {
  defaultTitle?: string;
  description?: string;
};

export function DefaultSEO({
  defaultTitle = 'Alpaca Main — Open-Source Market Data & Trading Stack',
  description = 'Open-source Alpaca API starter with Django, Channels WebSockets, Celery, Redis, React, TradingView Lightweight Charts, options chain, and historical market replay.',
}: Props) {
  const location = useLocation();
  const canonical = buildCanonical(location.pathname, location.search);
  const siteUrl = getSiteUrl();
  const image = `${siteUrl}/og-image.png`;
  const imageAlt =
    'Alpaca Main open-source trading terminal and market data stack preview';

  return (
    <Helmet defaultTitle={defaultTitle} titleTemplate="%s | Alpaca Main">
      <meta name="description" content={description} />
      <meta name="robots" content="index,follow" />

      <link rel="canonical" href={canonical} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Alpaca Main" />
      <meta property="og:title" content={defaultTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={image} />
      <meta property="og:image:type" content="image/png" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={imageAlt} />
      <meta property="og:locale" content="en_US" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={defaultTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={imageAlt} />
    </Helmet>
  );
}
