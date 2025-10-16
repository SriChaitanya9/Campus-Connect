
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { KeyRound, Mail, User, Bell, Camera, Trash2, Upload, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useState, useEffect } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';

// In a real app, this would come from an auth context
const MOCK_LOGGED_IN_USER_BASE = {
    name: 'Principal Davis',
    email: 'principal.davis@example.com',
    role: 'Administrator',
    avatar: 'https://picsum.photos/seed/a1/100/100'
};

const getInitialUser = () => {
  if (typeof window === 'undefined') {
    return MOCK_LOGGED_IN_USER_BASE;
  }
  const savedAvatar = localStorage.getItem('adminAvatar');
  return {
    ...MOCK_LOGGED_IN_USER_BASE,
    avatar: savedAvatar || MOCK_LOGGED_IN_USER_BASE.avatar,
  };
};


export default function AdminProfilePage() {
    const { toast } = useToast();
    const [user, setUser] = useState(getInitialUser());
    
    // This effect runs on the client after initial render to get the latest avatar
    useEffect(() => {
        const savedAvatar = localStorage.getItem('adminAvatar');
        if (savedAvatar) {
            setUser(prevUser => ({...prevUser, avatar: savedAvatar}));
        }
    }, []);

    const handlePasswordReset = () => {
        toast({
            title: "Password Reset Link Sent",
            description: `An email has been sent to ${user.email} with instructions to reset your password.`,
        });
    };

    const handlePhotoChange = () => {
        const newAvatarUrl = `https://picsum.photos/seed/${Date.now()}/100/100`;
        localStorage.setItem('adminAvatar', newAvatarUrl);
        setUser(prevUser => ({...prevUser, avatar: newAvatarUrl}));
        // Manually dispatch an event so other components (like UserNav) can update
        window.dispatchEvent(new Event('storage'));
        toast({
            title: "Photo Updated",
            description: "Your profile photo has been changed.",
        });
    };

    const handleRemovePhoto = () => {
        localStorage.removeItem('adminAvatar');
        setUser(prevUser => ({...prevUser, avatar: ''}));
         // Manually dispatch an event so other components (like UserNav) can update
        window.dispatchEvent(new Event('storage'));
        toast({
            title: "Photo Removed",
            description: "Your profile photo has been removed.",
        });
    };

  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between">
          <h1 className="font-headline text-3xl font-bold">My Profile</h1>
          <Button variant="outline" asChild>
            <Link href="/admin/dashboard">
              <ArrowLeft className="mr-2" />
              Back to Dashboard
            </Link>
          </Button>
       </div>
       
        <Card>
            <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center">
                <div className="relative group">
                    <Avatar className="h-24 w-24 border-2 border-primary">
                        <AvatarImage src={user.avatar} alt={user.name} data-ai-hint="person portrait" />
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button 
                                variant="outline"
                                size="icon"
                                className="absolute bottom-0 right-0 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-background/70 hover:bg-background"
                            >
                                <Camera className="h-4 w-4" />
                                <span className="sr-only">Change Photo</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuItem onClick={handlePhotoChange}>
                                <Upload className="mr-2 h-4 w-4" />
                                <span>Upload new photo</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={handleRemovePhoto} className="text-destructive focus:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                <span>Remove photo</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                     </DropdownMenu>
                </div>
                <div className="space-y-1">
                    <CardTitle className="text-3xl">{user.name}</CardTitle>
                    <CardDescription>Manage your personal information and account settings.</CardDescription>
                </div>
            </CardHeader>
            <CardContent className="space-y-8">
                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Account Information</h3>
                    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                        <div className="flex items-center gap-3">
                            <User className="text-muted-foreground" />
                            <div>
                                <p className="text-sm text-muted-foreground">Full Name</p>
                                <p className="font-medium">{user.name}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Mail className="text-muted-foreground" />
                            <div>
                                <p className="text-sm text-muted-foreground">Email Address</p>
                                <p className="font-medium">{user.email}</p>
                            </div>
                        </div>
                         <div className="flex items-center gap-3">
                            <User className="text-muted-foreground" />
                            <div>
                                <p className="text-sm text-muted-foreground">Role</p>
                                <p className="font-medium">{user.role}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <Separator />

                 <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Security</h3>
                     <Card className="max-w-md">
                        <CardContent className="p-4 flex items-center justify-between">
                            <div>
                                <Label htmlFor="reset-password">Reset Password</Label>
                                <p className="text-sm text-muted-foreground">Send a password reset link to your email.</p>
                            </div>
                            <Button id="reset-password" variant="outline" onClick={handlePasswordReset}>
                                <KeyRound className="mr-2 h-4 w-4" />
                                Send Link
                            </Button>
                        </CardContent>
                     </Card>
                </div>

                 <Separator />

                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Notification Settings</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex items-center justify-between rounded-lg border p-3">
                            <div className="flex items-center gap-3">
                                <Bell className="text-muted-foreground" />
                                <Label htmlFor="email-notifications">
                                    Email Notifications
                                    <p className="text-xs text-muted-foreground">Receive important updates via email.</p>
                                </Label>
                            </div>
                            <Switch id="email-notifications" defaultChecked />
                        </div>
                         <div className="flex items-center justify-between rounded-lg border p-3">
                            <div className="flex items-center gap-3">
                                <Bell className="text-muted-foreground" />
                                <Label htmlFor="push-notifications">
                                    Push Notifications
                                    <p className="text-xs text-muted-foreground">Get real-time alerts on your devices.</p>
                                </Label>
                            </div>
                            <Switch id="push-notifications" disabled />
                        </div>
                    </div>
                </div>
            </CardContent>
            <CardFooter>
                 <Button>Save Changes</Button>
            </CardFooter>
        </Card>
    </div>
  );
}
