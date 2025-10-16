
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
import { KeyRound, Mail, User, Bell, Camera } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useState } from 'react';

// In a real app, this would come from an auth context
const MOCK_LOGGED_IN_USER = {
    name: 'Principal Davis',
    email: 'principal.davis@example.com',
    role: 'Administrator',
    avatar: 'https://picsum.photos/seed/a1/100/100'
};


export default function AdminProfilePage() {
    const { toast } = useToast();
    const [user, setUser] = useState(MOCK_LOGGED_IN_USER);

    const handlePasswordReset = () => {
        toast({
            title: "Password Reset Link Sent",
            description: `An email has been sent to ${user.email} with instructions to reset your password.`,
        });
    };

    const handlePhotoChange = () => {
        const newAvatarUrl = `https://picsum.photos/seed/${Date.now()}/100/100`;
        setUser(prevUser => ({...prevUser, avatar: newAvatarUrl}));
        toast({
            title: "Photo Updated",
            description: "Your profile photo has been changed.",
        });
    };

  return (
    <div className="space-y-6">
       <h1 className="font-headline text-3xl font-bold">My Profile</h1>
       
        <Card>
            <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center">
                <div className="relative group">
                    <Avatar className="h-24 w-24 border-2 border-primary">
                        <AvatarImage src={user.avatar} alt={user.name} data-ai-hint="person portrait" />
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <Button 
                        variant="outline"
                        size="icon"
                        className="absolute bottom-0 right-0 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-background/70 hover:bg-background"
                        onClick={handlePhotoChange}
                    >
                        <Camera className="h-4 w-4" />
                        <span className="sr-only">Change Photo</span>
                    </Button>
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
