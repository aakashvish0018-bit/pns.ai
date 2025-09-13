
'use client';

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Home,
  LayoutDashboard,
  Ticket,
  LogOut,
  Sparkles,
  User,
  LogIn,
  Compass,
  QrCode,
  Shield,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { auth, db } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';


const menuItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/agent/dashboard', label: 'Agent Dashboard', icon: LayoutDashboard, roles: ['agent'] },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { toast } = useToast();
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserRole = async () => {
      if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setUserRole(userDoc.data().role);
        }
      } else {
        setUserRole(null);
      }
    };
    fetchUserRole();
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({
        title: 'Logged Out',
        description: 'You have been successfully logged out.',
      });
    } catch (error) {
      console.error('Logout failed:', error);
      toast({
        variant: 'destructive',
        title: 'Logout Failed',
        description: 'Could not log you out. Please try again.',
      });
    }
  };

  const filteredMenuItems = menuItems.filter(item => {
    if (!item.roles) return true; // public item
    if (!userRole) return false; // private item, but no user
    return item.roles.includes(userRole); // check if user has role
  });

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Ticket className="h-6 w-6" />
          </div>
          <span className="text-lg font-semibold">PNS.AI</span>
        </div>
      </SidebarHeader>
      <SidebarMenu className="flex-1">
        {filteredMenuItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <Link href={item.href} passHref>
              <SidebarMenuButton
                isActive={pathname === item.href}
                tooltip={{ children: item.label }}
              >
                <item.icon />
                <span>{item.label}</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        ))}

        {userRole === 'admin' && (
             <SidebarMenuItem>
                <Link href="/admin/dashboard" passHref>
                  <SidebarMenuButton
                    isActive={pathname === '/admin/dashboard'}
                    tooltip={{ children: "Admin Dashboard" }}
                  >
                    <Shield />
                    <span>Admin Dashboard</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
        )}
        
        <SidebarSeparator />
         <SidebarMenuItem>
            <Link href="/navratri-specials" passHref>
              <SidebarMenuButton
                isActive={pathname === '/navratri-specials'}
                tooltip={{ children: "Navratri Specials" }}
              >
                <Sparkles />
                <span>Navratri Specials</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
           
          {userRole === 'agent' && (
            <SidebarMenuItem>
                <Link href="/verify-pass" passHref>
                <SidebarMenuButton
                    isActive={pathname === '/verify-pass'}
                    tooltip={{ children: "Verify Pass" }}
                >
                    <QrCode />
                    <span>Verify Pass</span>
                </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
           )}
      </SidebarMenu>
      <SidebarFooter>
        <SidebarMenu>
          {user ? (
            <>
            <SidebarMenuItem>
                <Link href="/profile" passHref>
                    <SidebarMenuButton tooltip={{ children: 'Profile' }} isActive={pathname === '/profile'}>
                        <User />
                        <span>Profile</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton tooltip={{ children: 'Logout' }} onClick={handleLogout}>
                <LogOut />
                <span>Logout</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
            </>
          ) : (
            <SidebarMenuItem>
                <Link href="/login" passHref>
                    <SidebarMenuButton tooltip={{ children: 'Login' }} isActive={pathname === '/login'}>
                        <LogIn />
                        <span>Login</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
