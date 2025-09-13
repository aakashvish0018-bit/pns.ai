
'use client';

import { EventCard } from '@/components/app/event-card';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import type { Event } from '@/lib/data';
import { Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';


export default function NavratriSpecialsPage() {
    const [navratriEvents, setNavratriEvents] = useState<Event[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchNavratriEvents = async () => {
            setIsLoading(true);
            try {
                const eventsCollection = collection(db, 'events');
                // A simple text search for "navratri". For a more robust solution,
                // you might add a 'category' field to your events in Firestore.
                const q = query(eventsCollection, where('title', '>=', 'Navratri'), where('title', '<=', 'Navratri\uf8ff'));
                
                const eventSnapshot = await getDocs(collection(db, 'events'));
                const eventList = eventSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                } as Event));

                const filteredEvents = eventList.filter(event => 
                    event.title.toLowerCase().includes('navratri')
                );

                setNavratriEvents(filteredEvents);

            } catch (error) {
                console.error("Error fetching Navratri events:", error);
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'Could not fetch Navratri events.'
                });
            } finally {
                setIsLoading(false);
            }
        };

        fetchNavratriEvents();
    }, []);


    if (isLoading) {
        return (
            <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Navratri Specials</h2>
      </div>

      {navratriEvents.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {navratriEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="text-center text-muted-foreground border-2 border-dashed rounded-lg p-12">
            <p>No Navratri special events are available right now.</p>
            <p>Please check back later!</p>
        </div>
      )}
    </div>
  );
}
