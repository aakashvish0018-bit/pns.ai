
'use client';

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
import { CreditCard, Send, Sparkles } from 'lucide-react';
import type { Event } from '@/lib/data';


interface RequestAgentDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  agentId: string;
  event: Event;
}

export function RequestAgentDialog({ isOpen, onOpenChange, agentId, event }: RequestAgentDialogProps) {
  
  const handleSendRequest = () => {
    toast({
        title: "Reservation Confirmed!",
        description: `You paid ₹20. Agent ${agentId} will contact you shortly to arrange balance payment of ₹${event.cheapestPrice}.`
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Confirm Your Reservation</DialogTitle>
          <DialogDescription>
            You are reserving passes for <span className="font-semibold text-primary">{event.title}</span> from Agent {agentId}.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
            <div className="flex flex-col items-center justify-center space-y-2 rounded-lg border border-accent/50 bg-accent/10 p-6">
                <Sparkles className="h-8 w-8 text-accent" />
                <p className="text-sm text-accent-foreground/80">You are paying a</p>
                <p className="text-4xl font-bold text-accent">₹20</p>
                <p className="text-sm text-center text-accent-foreground/80">flat reservation fee to lock your passes.</p>
            </div>
            <p className="mt-4 text-center text-xs text-muted-foreground">
                This amount goes to PassWise as a service fee. You will pay the full pass price of <span className="font-semibold">₹{event.cheapestPrice}</span> directly to the agent.
            </p>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSendRequest} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <CreditCard className="mr-2 h-4 w-4" />
            Pay ₹20 and Reserve
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
