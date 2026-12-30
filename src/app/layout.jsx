import '@fontsource-variable/spline-sans-mono';
import '@/styles/base.css';
import '@/styles/start-page.css';
import '@/styles/tools.css';

const title = 'Roman Raw: explore the Nancy Grace Roman Space Telescope’s own data';
const description = "Explore the Nancy Grace Roman Space Telescope's own measurements, straight from the MAST archive.";

/** What a shared link looks like in LinkedIn, X or a chat. data/build_sight_previews.py makes the picture. */
const share = {
  title: 'This light left before the Earth existed',
  description: 'Fly through the Nancy Grace Roman Space Telescope’s own data. Free, no sign-up.',
};

export const metadata = {
  metadataBase: new URL('https://roman-raw.lekhanaclicks.workers.dev'),
  title,
  description,
  openGraph: {
    ...share,
    siteName: 'Roman Raw',
    type: 'website',
    url: '/',
    images: [
      {
        url: '/share.jpg',
        width: 1200,
        height: 630,
        alt: 'A group of orange galaxies bending the light of a galaxy far behind them into an arc',
      },
    ],
  },
  twitter: { ...share, card: 'summary_large_image', images: ['/share.jpg'] },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
