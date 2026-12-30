import '@fontsource-variable/spline-sans-mono';
import '@/styles/base.css';
import '@/styles/start-page.css';
import '@/styles/tools.css';

export const metadata = {
  title: 'Roman Raw: explore the Nancy Grace Roman Space Telescope’s own data',
  description: "Explore the Nancy Grace Roman Space Telescope's own measurements, straight from the MAST archive.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
