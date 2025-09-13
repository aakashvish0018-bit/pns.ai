
// This file contains the type definitions for the data used in the app.
// The actual data is now fetched from Firebase Firestore.

export type Event = {
  id: string;
  title: string;
  date: string;
  location: string;
  opensAt: string;
  isVerified: boolean;
  cheapestPrice: number;
  officialPrice: number;
  agentId: string;
  passesLeft: number;
  image: string;
  priceBreakdown: {
    organizer: number;
    commission: number;
    platform: number;
  };
};

export type AgentRequest = {
  id: string;
  buyerName: string;
  buyerPhone: string;
  event: string;
  price: number;
};
