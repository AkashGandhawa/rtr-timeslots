import './globals.css';

export const metadata = {
  title: 'RTR Timeslots — Book a Slot',
  description: 'Time slot booking board — Rotaract Club of University of Moratuwa',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-body min-h-screen">{children}</body>
    </html>
  );
}
