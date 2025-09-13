
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, doc, getDoc, getDocs, updateDoc } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Shield } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

type Agent = {
    id: string;
    name: string;
    email: string;
    status: 'approved' | 'pending' | 'rejected';
};

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(true);

  const fetchAgents = async () => {
    setIsDataLoading(true);
    try {
        const usersCollection = collection(db, 'users');
        const userSnapshot = await getDocs(usersCollection);
        const agentList = userSnapshot.docs
            .filter(doc => doc.data().role === 'agent')
            .map(doc => ({
                id: doc.id,
                name: doc.data().name,
                email: doc.data().email,
                status: doc.data().agentStatus || 'pending',
            }));
        setAgents(agentList);
    } catch (error) {
        console.error("Error fetching agents:", error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to fetch agent data.',
        });
    } finally {
        setIsDataLoading(false);
    }
  };


  useEffect(() => {
    const checkAdmin = async () => {
      if (!loading) {
        if (!user) {
          router.push('/login');
          return;
        }

        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists() && userDoc.data().role === 'admin') {
          setIsAdmin(true);
          fetchAgents();
        } else {
          router.push('/');
        }
      }
    };

    checkAdmin();
  }, [user, loading, router]);
  
  const handleAgentStatusChange = async (agentId: string, newStatus: 'approved' | 'rejected') => {
      try {
          const agentDocRef = doc(db, 'users', agentId);
          await updateDoc(agentDocRef, { agentStatus: newStatus });
          toast({
              title: 'Success',
              description: `Agent has been ${newStatus}.`,
          });
          // Refresh agent list
          fetchAgents();
      } catch (error) {
           console.error("Error updating agent status:", error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Could not update agent status.',
            });
      }
  };


  if (loading || !isAdmin || isDataLoading) {
    return (
       <div className="flex h-screen w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="h-8 w-8 text-primary" />
          <h2 className="text-3xl font-bold tracking-tight">Admin Dashboard</h2>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Manage Agents</CardTitle>
          <CardDescription>Approve, reject, or view agent applications.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agents.map((agent) => (
                <TableRow key={agent.id}>
                  <TableCell className="font-medium">{agent.name}</TableCell>
                  <TableCell>{agent.email}</TableCell>
                  <TableCell>
                    <Badge variant={
                        agent.status === 'approved' ? 'default' : 
                        agent.status === 'pending' ? 'secondary' : 'destructive'
                    } className={agent.status === 'approved' ? 'bg-green-600' : ''}>
                        {agent.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="space-x-2">
                    {agent.status === 'pending' && (
                        <>
                            <Button size="sm" onClick={() => handleAgentStatusChange(agent.id, 'approved')}>Approve</Button>
                            <Button size="sm" variant="destructive" onClick={() => handleAgentStatusChange(agent.id, 'rejected')}>Reject</Button>
                        </>
                    )}
                    {agent.status !== 'pending' && (
                         <Button size="sm" variant="outline">View</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
