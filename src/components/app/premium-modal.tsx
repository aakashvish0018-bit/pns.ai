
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
import { Sparkles, Crown, CreditCard } from 'lucide-react';

interface PremiumModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSuccess: () => void;
}

export function PremiumModal({ isOpen, onOpenChange, onSuccess }: PremiumModalProps) {
  
  const handlePremiumPurchase = () => {
    toast({
        title: "Upgrade Successful!",
        description: "Welcome to PNS.AI Premium! You now have unlimited access."
    });
    onSuccess();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Crown className="text-accent"/>
            Upgrade to PNS.AI Premium
          </DialogTitle>
          <DialogDescription>
            Unlock unlimited AI chat and get the best event deals, instantly.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
            <div className="flex flex-col items-center justify-center space-y-2 rounded-lg border border-accent/50 bg-accent/10 p-6">
                <Sparkles className="h-8 w-8 text-accent" />
                <p className="text-sm text-accent-foreground/80">One-time payment for</p>
                <p className="text-4xl font-bold text-accent">₹18</p>
                <p className="text-sm text-center text-accent-foreground/80">unlimited lifetime access.</p>
            </div>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground list-disc list-inside">
                <li>Unlimited conversations with our AI assistant</li>
                <li>Priority access to new features</li>
                <li>Exclusive deals and early bird info</li>
            </ul>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handlePremiumPurchase} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <CreditCard className="mr-2 h-4 w-4" />
            Pay ₹18 and Upgrade
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
