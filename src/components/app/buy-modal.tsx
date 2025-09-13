
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import type { Event } from '@/lib/data';
import { CreditCard, MessageSquare, BadgeCheck, ShieldAlert } from 'lucide-react';
import { RequestAgentDialog } from './request-agent-dialog';

interface BuyModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  event: Event;
}

export function BuyModal({ isOpen, onOpenChange, event }: BuyModalProps) {
  const [isRequestAgentOpen, setIsRequestAgentOpen] = useState(false);

  const handlePayInApp = () => {
    toast({
      title: 'Payment Simulation',
      description: 'Opening payment link. After payment, your pass will be generated.',
    });
    onOpenChange(false);
  };

  const handleRequestAgent = () => {
    onOpenChange(false);
    setIsRequestAgentOpen(true);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Get Passes for {event.title}</DialogTitle>
            <DialogDescription>
              Cheapest via Agent {event.agentId} for ₹{event.cheapestPrice}. Choose your purchase method below.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              <div
                className="rounded-lg border-2 border-primary bg-primary/5 p-4 flex flex-col items-center text-center"
              >
                <BadgeCheck className="h-8 w-8 text-primary mb-2" />
                <h4 className="font-semibold text-primary">Pay Online</h4>
                <p className="text-sm text-primary/80 mb-4">
                  Pay the full amount now and get a guaranteed, instantly generated QR code pass.
                </p>
                <Button
                  variant="default"
                  className="w-full mt-auto"
                  onClick={handlePayInApp}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  Pay ₹{event.cheapestPrice} Now
                </Button>
              </div>

             <div
                className="rounded-lg border border-border p-4 flex flex-col items-center text-center"
              >
                <ShieldAlert className="h-8 w-8 text-accent mb-2" />
                <h4 className="font-semibold text-accent-foreground">Reserve & Pay Later</h4>
                <p className="text-sm text-muted-foreground mb-4">
                   Pay a flat ₹20 fee to reserve your pass. The agent will contact you to collect the balance.
                </p>
                <Button
                  variant="secondary"
                  className="w-full mt-auto"
                  onClick={handleRequestAgent}
                >
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Reserve for ₹20
                </Button>
              </div>
          </div>
           <DialogFooter className="text-xs text-muted-foreground text-center">
            Only in-app online payments are eligible for a guaranteed refund and entry.
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <RequestAgentDialog
        isOpen={isRequestAgentOpen}
        onOpenChange={setIsRequestAgentOpen}
        agentId={event.agentId}
        event={event}
      />
    </>
  );
}
