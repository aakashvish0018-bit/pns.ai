
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';
import { Ticket } from 'lucide-react';

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);


  if (loading || !user) {
    return null; // Or a loading spinner
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">My Profile</h2>
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={user.photoURL || ''} />
            <AvatarFallback className="text-2xl">
              {user.email?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-2xl">{user.displayName || 'User'}</CardTitle>
            <CardDescription>{user.email}</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
            <h3 className="text-xl font-bold tracking-tight mb-4">My Passes</h3>
            <div className="text-center text-muted-foreground border-2 border-dashed rounded-lg p-12 flex flex-col items-center">
                <Ticket className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="font-semibold text-lg mb-1">You have no passes yet.</p>
                <p className="mb-4">Once you buy or reserve a pass, it will show up here.</p>
                <Button onClick={() => router.push('/explore')}>
                    Find an Event
                </Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
