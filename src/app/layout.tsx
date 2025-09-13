
'use client';

import { useState, useEffect } from 'react';
import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppHeader } from '@/components/app/header';
import { AppSidebar } from '@/components/app/sidebar-nav';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/hooks/use-auth';
import { SplashScreen } from '@/components/app/splash-screen';

// This metadata is now static and can't be dynamically changed in a client component.
// If you need dynamic metadata, you'd export a generateMetadata function from a server component.
// export const metadata: Metadata = {
//   title: 'PNS.AI',
//   description: 'Find and purchase verified event passes.',
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000); // Show splash screen for 3 seconds

    return () => clearTimeout(timer);
  }, []);


  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>PNS.AI</title>
        <meta name="description" content="Find and purchase verified event passes." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
         {isLoading ? (
          <SplashScreen />
        ) : (
            <AuthProvider>
                <SidebarProvider>
                <AppSidebar />
                <SidebarInset>
                    <AppHeader />
                    {children}
                </SidebarInset>
                </SidebarProvider>
                <Toaster />
            </AuthProvider>
        )}
      </body>
    </html>
  );
}
