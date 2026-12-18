import type { Metadata } from 'next';import './globals.css';
export const metadata: Metadata = { title: 'APEX Discover | Opportunities for your next step', description: 'Explore scholarships, exchange programs, competitions and opportunities. Check eligibility requirements and take your next step with APEX Discover.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html> }
