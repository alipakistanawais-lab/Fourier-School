import { Inter } from 'next/font/google';
import './globals.css';
import AutoDeployRefresh from '@/components/system/AutoDeployRefresh';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  metadataBase: new URL('https://www.fourierschool.com'),
  title: 'Fourier International School | Excellence in Education | Akure, Nigeria',
  description: 'Fourier International School is a premier co-educational private institution in Akure, Nigeria. Offering world-class education from ages 1-16 with international curricula and Nigerian cultural values.',
  keywords: [
    'international school',
    'education Nigeria',
    'Akure schools',
    'private school',
    'EYFS curriculum',
    'Cambridge Primary',
    'IGCSE',
    'A-Levels',
    'Fourier International School'
  ],
  authors: [{ name: 'Fourier International School' }],
  creator: 'Fourier International School',
  publisher: 'Fourier International School',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: 'Fourier International School | Excellence in Education',
    description: 'Premier co-educational private institution in Akure, Nigeria. World-class education from ages 1-16.',
    url: 'https://www.fourierschool.com',
    siteName: 'Fourier International School',
    images: [
      {
        url: '/images/school-og-image.svg',
        width: 1200,
        height: 630,
        alt: 'Fourier International School Campus',
      },
    ],
    locale: 'en_NG',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fourier International School | Excellence in Education',
    description: 'Premier co-educational private institution in Akure, Nigeria. World-class education from ages 1-16.',
    creator: '@fourier60970',
    images: ['/images/school-og-image.svg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code-here',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={inter.className}>
        <AutoDeployRefresh />
        <div className="min-h-screen bg-white">
          {children}
        </div>
      </body>
    </html>
  );
}