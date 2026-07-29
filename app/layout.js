import './globals.css';

export const metadata = {
  title: 'Rotaract Mora | Time Slot Booking Manager',
  description: 'Time Slot Booking Manager — Rotaract Club of University of Moratuwa',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-body min-h-screen">{children}</body>
    </html>
  );
}
