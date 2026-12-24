import type { Metadata } from 'next';
import { ClerkProviderWrapper } from './ClerkProviderWrapper';
import './globals.css';
import Navbar from '@/components/Navbar';
import Toast from '@/components/Toast';
import Footer from '@/components/Footer';
import AccountSync from '@/components/AccountSync';

export const metadata: Metadata = {
  title: 'SHDWMEN — Wear Your Identity',
  description: 'Premium streetwear for the modern shadow',
  verification: {
    google: 'vrtYGck1btHRTge396p3JuWR-OgoGwZ22tWk3bbeIsc',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body bg-white text-black overflow-x-hidden">
        <ClerkProviderWrapper>
          <AccountSync />
          <Navbar />
          <main style={{ paddingTop: '72px' }}>{children}</main>
          <Footer />
          <Toast />
        </ClerkProviderWrapper>
      </body>
    </html>
  );
}
