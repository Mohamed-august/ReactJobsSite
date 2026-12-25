import { Roboto } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import ToastProvider from '@/components/ToastProvider';

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-roboto',
});

export const metadata = {
  title: 'React Jobs',
  description: 'Find the React job that fits your skill set',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={roboto.variable}>
      <body className="font-sans">
        <Navbar />
        <main>{children}</main>
        <ToastProvider />
      </body>
    </html>
  );
}
