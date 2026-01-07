'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, User, PlusCircle, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getGuests, addGuest, setActiveGuest, type GuestProfile, clearActiveGuest, removeGuest } from '@/hooks/use-solved-questions';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [displayName, setDisplayName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existingGuests, setExistingGuests] = useState<GuestProfile[]>([]);
  const [view, setView] = useState<'loading' | 'create_guest' | 'guest_list'>('loading');

  useEffect(() => {
    // On mount, clear any active session to ensure a clean login flow
    clearActiveGuest();
    const guests = getGuests();
    setExistingGuests(guests);
    if (guests.length > 0) {
      setView('guest_list');
    } else {
      setView('create_guest');
    }
  }, []);
  
  const handleNewGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName) {
        toast({
            variant: 'destructive',
            title: 'Name Required',
            description: 'Please enter a name to create a guest session.',
        });
        return;
    };
    setIsSubmitting(true);
    const newGuest = addGuest(displayName);
    setActiveGuest(newGuest.id);
    router.push('/');
  };
  
  const handleExistingGuestLogin = (guest: GuestProfile) => {
    setActiveGuest(guest.id);
    router.push('/');
  }

  const handleDeleteGuest = (guestId: string) => {
    removeGuest(guestId);
    const updatedGuests = getGuests();
    setExistingGuests(updatedGuests);
    if(updatedGuests.length === 0){
        setView('create_guest');
    }
  }
  
  const renderGuestList = () => (
    <Card className="w-full max-w-md animate-fade-in">
      <CardHeader className="text-center">
         <CardTitle className="text-2xl">Welcome Back!</CardTitle>
         <CardDescription>Continue one of your sessions or create a new one.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
          <div className="w-full space-y-2">
            {existingGuests.map(guest => (
                <div key={guest.id} className="flex items-center gap-2 group">
                    <Button onClick={() => handleExistingGuestLogin(guest)} variant="outline" className="w-full justify-start text-left h-14">
                        <Avatar className="h-9 w-9 mr-4">
                            <AvatarFallback>{guest.name.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <span className="font-semibold">{guest.name}</span>
                    </Button>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive opacity-50 group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); handleDeleteGuest(guest.id); }}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            ))}
          </div>
          <Button variant="ghost" onClick={() => setView('create_guest')} className="w-full mt-4">
            <PlusCircle className="mr-2 h-4 w-4" />
            Create a New Guest Session
          </Button>
      </CardContent>
    </Card>
  );

  const renderCreateGuest = () => (
    <Card className="w-full max-w-md animate-fade-in">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Welcome to DSA Dive</CardTitle>
          <CardDescription>Create a local guest session to track your progress.</CardDescription>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleNewGuest} className="space-y-4">
                <div className="space-y-2">
                <Label htmlFor="name-guest">Your Name or Session Name</Label>
                <Input id="name-guest" placeholder="e.g., 'Practice Session'" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
                </div>
                <Button type="submit" disabled={isSubmitting} className="w-full">
                    {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Starting...</> : 'Continue as Guest'}
                </Button>
            </form>
            {existingGuests.length > 0 && <Button variant="link" onClick={() => setView('guest_list')} className="w-full mt-2">Back to guest list</Button>}
        </CardContent>
      </Card>
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      {view === 'loading' ? (
        <Loader2 className="h-8 w-8 animate-spin" />
      ) : view === 'guest_list' ? (
        renderGuestList()
      ) : (
        renderCreateGuest()
      )}
    </div>
  );
}
