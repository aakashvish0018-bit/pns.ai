
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronDown, Ticket, User, Clock, Info } from 'lucide-react';

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { Event } from '@/lib/data';
import { BuyModal } from './buy-modal';
import { cn } from '@/lib/utils';

interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  const [isBuyModalOpen, setIsBuyModalOpen] = useState(false);

  return (
    <>
      <Card className="flex flex-col overflow-hidden shadow-lg transition-shadow hover:shadow-xl">
        <CardHeader className="relative h-40 w-full p-0">
          <Image
            src={event.image}
            alt={event.title}
            width={600}
            height={400}
            className="h-full w-full object-cover"
            data-ai-hint="event poster"
          />
          <Badge
            variant={event.isVerified ? 'default' : 'destructive'}
            className={cn(
                'absolute right-2 top-2',
                event.isVerified ? 'bg-green-600' : 'bg-destructive'
            )}
          >
            {event.isVerified ? 'Verified' : 'Unverified'}
          </Badge>
        </CardHeader>
        <CardContent className="flex-1 p-4">
          <h3 className="font-headline text-lg font-bold">{event.title}</h3>
          <p className="text-sm text-muted-foreground">
            {event.date} &middot; {event.location} &middot; Gates open {event.opensAt}
          </p>
          <div className="mt-4">
            <p className="font-semibold">
              Cheapest verified: <span className="text-xl font-bold text-primary">₹{event.cheapestPrice}</span>
            </p>
            <p className="text-xs text-muted-foreground">
              Official price <span className="line-through">₹{event.officialPrice}</span>
            </p>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span>Agent: {event.agentId}</span>
            </div>
            <div className="flex items-center gap-1">
              <Ticket className="h-3 w-3" />
              <span>{event.passesLeft} passes left</span>
            </div>
          </div>
        </CardContent>
        <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="price-breakdown" className="border-t">
                <AccordionTrigger className="px-4 py-2 text-xs font-semibold text-muted-foreground">
                    <div className="flex items-center gap-1">
                        <Info className="h-4 w-4" />
                        <span>Price Breakdown</span>
                    </div>
                </AccordionTrigger>
                <AccordionContent className="bg-muted/50 px-4 py-3 text-sm">
                    <ul className="space-y-1">
                        <li className="flex justify-between"><span>Organizer price:</span> <span>₹{event.priceBreakdown.organizer}</span></li>
                        <li className="flex justify-between"><span>Agent commission:</span> <span>₹{event.priceBreakdown.commission}</span></li>
                        <li className="flex justify-between"><span>Platform fee:</span> <span>₹{event.priceBreakdown.platform}</span></li>
                    </ul>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
        <CardFooter className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-secondary/30 p-2">
            <Button
              variant="outline"
              onClick={() => setIsBuyModalOpen(true)}
            >
              Request Agent
            </Button>
            <Button onClick={() => setIsBuyModalOpen(true)}>
              Buy (Guaranteed)
            </Button>
        </CardFooter>
      </Card>
      <BuyModal
        isOpen={isBuyModalOpen}
        onOpenChange={setIsBuyModalOpen}
        event={event}
      />
    </>
  );
}
