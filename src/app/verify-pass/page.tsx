
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Camera, CheckCircle, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type VerificationStatus = 'idle' | 'valid' | 'invalid';

export default function VerifyPassPage() {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('idle');
  const [manualCode, setManualCode] = useState('');

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    getCameraPermission();
    
    // Cleanup function to stop the camera stream when the component unmounts
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, []);

  const handleManualVerify = () => {
    // Reset status on new verification
    setVerificationStatus('idle'); 
    
    // Add a small delay to allow UI to reset before showing new status
    setTimeout(() => {
        if (manualCode.trim().toUpperCase() === 'VALID123') {
          setVerificationStatus('valid');
        } else {
          setVerificationStatus('invalid');
        }
    }, 100);
  };

  const VerificationResult = () => {
    if (verificationStatus === 'idle') return null;

    const isValid = verificationStatus === 'valid';

    return (
      <Card className={cn("mt-6", isValid ? "border-green-500" : "border-destructive")}>
        <CardHeader className="text-center">
          <div className="flex justify-center items-center mb-2">
            {isValid ? (
              <CheckCircle className="h-12 w-12 text-green-500" />
            ) : (
              <XCircle className="h-12 w-12 text-destructive" />
            )}
          </div>
          <CardTitle className={cn(isValid ? "text-green-600" : "text-destructive")}>
            {isValid ? 'Pass is Valid' : 'Pass is Invalid'}
          </CardTitle>
          <CardDescription>
            {isValid ? 'Access granted for Anubhav Singh Bassi Live.' : 'Reason: Pass has already been used or is not valid.'}
          </CardDescription>
        </CardHeader>
        {isValid && (
             <CardContent>
                <div className="text-sm space-y-2 text-left">
                    <p><strong>Event:</strong> Anubhav Singh Bassi Live</p>
                    <p><strong>Buyer:</strong> Rohan Verma</p>
                    <p><strong>Pass Type:</strong> VIP</p>
                    <p><strong>Scanned At:</strong> {new Date().toLocaleString()}</p>
                </div>
            </CardContent>
        )}
      </Card>
    );
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Pass Verification</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>QR Code Scanner</CardTitle>
          <CardDescription>Point the camera at a pass's QR code to verify it instantly.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="aspect-video w-full bg-muted rounded-md flex items-center justify-center overflow-hidden relative">
             <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
             {hasCameraPermission === null && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white">
                    <Camera className="h-8 w-8 mb-2" />
                    <span>Requesting Camera...</span>
                </div>
             )}
          </div>
          {hasCameraPermission === false && (
            <Alert variant="destructive" className="mt-4">
              <Camera className="h-4 w-4" />
              <AlertTitle>Camera Access Required</AlertTitle>
              <AlertDescription>
                Please allow camera access in your browser settings to use the scanner.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Manual Verification</CardTitle>
          <CardDescription>If the QR code isn't scanning, you can enter the code manually.</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Input 
            placeholder="Enter pass code (e.g., VALID123)" 
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
          />
          <Button onClick={handleManualVerify}>Verify</Button>
        </CardContent>
      </Card>

      <VerificationResult />

    </div>
  );
}
