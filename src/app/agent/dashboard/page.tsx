
'use client';

import { useState, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger
} from '@/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { DollarSign, Percent, Ticket, Loader2, PlusCircle, Sparkles } from 'lucide-react';
import {
  dynamicStockUpdate,
  type DynamicStockUpdateInput,
  type DynamicStockUpdateOutput,
} from '@/ai/flows/dynamic-stock-update';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs, onSnapshot } from 'firebase/firestore';

const stockUpdateSchema = z.object({
  message: z.string().min(10, 'Please paste the message from your source.'),
});

const stockSchema = z.object({
    eventName: z.string().min(1, "Event name is required"),
    passType: z.string().min(1, "Pass type is required"),
    price: z.coerce.number().min(0, "Price must be a positive number"),
    quantity: z.coerce.number().int().min(1, "Quantity must be at least 1"),
});

type StockItem = {
    id: string;
    eventName: string;
    passType: string;
    price: number;
    quantity: number;
};

export default function AgentDashboard() {
  const { user, loading } = useAuth();
  const [stockUpdateResult, setStockUpdateResult] = useState<DynamicStockUpdateOutput | null>(null);
  const [isStockUpdateLoading, setIsStockUpdateLoading] = useState(false);
  const [isAddStockOpen, setIsAddStockOpen] = useState(false);
  const [agentStock, setAgentStock] = useState<StockItem[]>([]);
  const [isStockLoading, setIsStockLoading] = useState(true);

  useEffect(() => {
    if (user) {
        setIsStockLoading(true);
        const q = query(collection(db, "stock"), where("agentId", "==", user.uid));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const stock: StockItem[] = [];
            querySnapshot.forEach((doc) => {
                stock.push({ id: doc.id, ...doc.data() } as StockItem);
            });
            setAgentStock(stock);
            setIsStockLoading(false);
        }, (error) => {
            console.error("Error fetching stock: ", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch stock.' });
            setIsStockLoading(false);
        });
        return () => unsubscribe();
    }
  }, [user]);

  const stockUpdateForm = useForm<z.infer<typeof stockUpdateSchema>>({
    resolver: zodResolver(stockUpdateSchema),
    defaultValues: {
      message: '✨ Nine Nights, Endless Energy. One Rangilo Raas. 🌙💃\n\n🎟 Passes from ₹200 – ₹2000 | Limited Seats\n\nFrom youthful beats → to Ahmedabad’s grand premium nights:\n1️⃣ Probuzz Garba + Mandli\n2️⃣ Rasleela (9 Brothers)\n3️⃣ Mangalya Vatika (Navli Ramzat)\n4️⃣ Nagri Na Norta\n5️⃣ Rataldi\n6️⃣ Madhratri\n7️⃣ Amdavadi Garba\n8️⃣ 🌸 PYC Garba (Rangilo Raas – Premium Pick!)\n9️⃣ Radhe Raas\n🔟 Ranzaniyu\n... till 🌙 Divi – The Grand Finale',
    },
  });

  const stockForm = useForm<z.infer<typeof stockSchema>>({
    resolver: zodResolver(stockSchema),
    defaultValues: {
      eventName: '',
      passType: 'General',
      price: 0,
      quantity: 1,
    },
  });

  const onStockUpdateSubmit: SubmitHandler<z.infer<typeof stockUpdateSchema>> = async (data) => {
    setIsStockUpdateLoading(true);
    setStockUpdateResult(null);
    try {
      const result = await dynamicStockUpdate(data.message);
      setStockUpdateResult(result);
      toast({
        title: 'Stock Identified!',
        description: result.summary,
      });
    } catch (error) {
      console.error('AI stock update failed:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not parse the message.',
      });
    } finally {
      setIsStockUpdateLoading(false);
    }
  };

  const onStockSubmit: SubmitHandler<z.infer<typeof stockSchema>> = async (data) => {
    if (!user) return;
    try {
        await addDoc(collection(db, "stock"), {
            ...data,
            agentId: user.uid,
            createdAt: serverTimestamp(),
        });
        toast({
            title: "Stock Added!",
            description: `${data.quantity} passes for ${data.eventName} have been added.`
        });
        stockForm.reset();
        setIsAddStockOpen(false);
    } catch (error) {
        console.error("Error adding stock: ", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not add stock.' });
    }
  }
  
  if (loading) {
      return (
          <div className="flex h-screen w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Agent Dashboard</h2>
        <Button>Quick Sell</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quota Left</CardTitle>
            <Ticket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">250</div>
            <p className="text-xs text-muted-foreground">/ 1000 passes this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Settlements</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹12,234.50</div>
            <p className="text-xs text-muted-foreground">From 15 sales</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Commission Rate</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8%</div>
            <p className="text-xs text-muted-foreground">On all verified sales</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="stock" className="space-y-4">
        <TabsList>
          <TabsTrigger value="requests">New Requests</TabsTrigger>
          <TabsTrigger value="stock">My Stock</TabsTrigger>
          <TabsTrigger value="sales">Sales History</TabsTrigger>
          <TabsTrigger value="stock-update">Dynamic Stock AI</TabsTrigger>
        </TabsList>
        <TabsContent value="requests" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* This will be implemented later */}
          </div>
        </TabsContent>
        <TabsContent value="stock">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>My Pass Inventory</CardTitle>
                        <CardDescription>A list of passes you are currently selling.</CardDescription>
                    </div>
                    <Dialog open={isAddStockOpen} onOpenChange={setIsAddStockOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add New Stock
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add New Pass Stock</DialogTitle>
                                <DialogDescription>Fill in the details to add new passes to your inventory.</DialogDescription>
                            </DialogHeader>
                            <Form {...stockForm}>
                                <form onSubmit={stockForm.handleSubmit(onStockSubmit)} className="space-y-4">
                                    <FormField control={stockForm.control} name="eventName" render={({ field }) => (
                                        <FormItem><FormLabel>Event Name</FormLabel><FormControl><Input placeholder="e.g. Kanawati Navratri" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                     <FormField control={stockForm.control} name="passType" render={({ field }) => (
                                        <FormItem><FormLabel>Pass Type</FormLabel><FormControl><Input placeholder="e.g. VIP, General, Phase 1" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField control={stockForm.control} name="price" render={({ field }) => (
                                            <FormItem><FormLabel>Price (₹)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={stockForm.control} name="quantity" render={({ field }) => (
                                            <FormItem><FormLabel>Quantity</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                    </div>
                                    <DialogFooter>
                                        <Button type="submit">Add Stock</Button>
                                    </DialogFooter>
                                </form>
                            </Form>
                        </DialogContent>
                    </Dialog>
                </CardHeader>
                <CardContent>
                    {isStockLoading ? (
                        <div className="flex items-center justify-center p-8">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                            <TableRow>
                                <TableHead>Event</TableHead>
                                <TableHead>Pass Type</TableHead>
                                <TableHead>Price (₹)</TableHead>
                                <TableHead>Quantity Left</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                            </TableHeader>
                            <TableBody>
                                {agentStock.map((stock) => (
                                    <TableRow key={stock.id}>
                                        <TableCell className="font-medium">{stock.eventName}</TableCell>
                                        <TableCell>{stock.passType}</TableCell>
                                        <TableCell>₹{stock.price}</TableCell>
                                        <TableCell>{stock.quantity}</TableCell>
                                        <TableCell>
                                            <Button variant="outline" size="sm">Edit</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="sales">
          <Card>
            <CardHeader>
              <CardTitle>Sales History</CardTitle>
              <CardDescription>A list of your recent sales.</CardDescription>
            </CardHeader>
            <CardContent>
              {/* This will be implemented later */}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="stock-update">
          <Card>
            <CardHeader>
              <CardTitle>Dynamic Stock Update</CardTitle>
              <CardDescription>Paste a message from your source to automatically update your stock.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Form {...stockUpdateForm}>
                <form onSubmit={stockUpdateForm.handleSubmit(onStockUpdateSubmit)} className="space-y-4">
                    <FormField control={stockUpdateForm.control} name="message" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Pasted Message</FormLabel>
                            <FormControl><Textarea className="min-h-[200px] font-mono text-xs" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                     )} />
                  <div>
                    <Button type="submit" disabled={isStockUpdateLoading}>
                      {isStockUpdateLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      <Sparkles className="mr-2 h-4 w-4" />
                      Parse and Update Stock
                    </Button>
                  </div>
                </form>
              </Form>
              {isStockUpdateLoading && (
                <div className="flex items-center justify-center rounded-lg border border-dashed p-8">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              )}
              {stockUpdateResult && (
                <Card className="bg-primary/5">
                  <CardHeader>
                    <CardTitle className="text-primary">AI-Extracted Stock</CardTitle>
                    <CardDescription>{stockUpdateResult.summary}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Event Name</TableHead>
                                    <TableHead>Price Range</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {stockUpdateResult.events.map((event, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="font-medium">{event.eventName}</TableCell>
                                        <TableCell>{event.priceRange || 'N/A'}</TableCell>
                                        <TableCell>
                                            <Button variant="outline" size="sm">Set Stock Details</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                    <Button className="w-full">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add all to My Stock
                    </Button>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
