
'use client';

import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Zap, Users, MessageSquare, ArrowLeft } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

const planDetails = {
  name: 'Standard Plan',
  price: '₹4999',
  period: 'month',
  features: [
    'Up to 500 students',
    'Full access to all modules',
    'Email & WhatsApp support',
    'Daily backups',
  ],
  usage: [
    { name: 'Students', current: 4, max: 500, icon: <Users /> },
    { name: 'Communications Sent', current: 2, max: 1000, icon: <MessageSquare /> },
  ],
  nextBillingDate: 'November 12, 2024',
};

// In a real app, this would come from an auth context.
const MOCK_LOGGED_IN_USER_EMAIL = 'principal.davis@example.com';
const MASTER_ADMIN_EMAIL = 'super.admin@example.com';

export default function BillingPage() {
  const [isHostelFeeEnabled, setIsHostelFeeEnabled] = useState(true);
  const [isBusFeeEnabled, setIsBusFeeEnabled] = useState(false);
  const [isMasterAdmin, setIsMasterAdmin] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const loggedInUserStr = localStorage.getItem('loggedInUser');
    if (loggedInUserStr) {
      try {
        const loggedInUser = JSON.parse(loggedInUserStr);
        // This is a mock check. In a real app, you'd check roles/permissions.
        setIsMasterAdmin(loggedInUser.email === MASTER_ADMIN_EMAIL);
      } catch (e) {
        console.error("Failed to parse loggedInUser", e);
      }
    }
  }, []);

  const handleSaveSettings = () => {
    // In a real app, this would save to a database.
    // We're storing it in localStorage to simulate persistence across page navigation.
    localStorage.setItem('feeSettings', JSON.stringify({ isHostelFeeEnabled, isBusFeeEnabled }));
    toast({
        title: "Settings Saved",
        description: "Your fee structure settings have been updated.",
    });
    console.log({ isHostelFeeEnabled, isBusFeeEnabled });
  };
  
  // In a real app, you'd fetch this from a user settings/context API.
  // Here, we use localStorage to persist the setting on the client side.
  useEffect(() => {
    const savedSettings = localStorage.getItem('feeSettings');
    if (savedSettings) {
      try {
        const { isHostelFeeEnabled: hostel, isBusFeeEnabled: bus } = JSON.parse(savedSettings);
        setIsHostelFeeEnabled(hostel);
        setIsBusFeeEnabled(bus);
      } catch (e) {
        console.error("Failed to parse fee settings from localStorage", e);
      }
    }
  }, []);


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Billing & Subscription</h1>
         <Button variant="outline" asChild>
            <Link href="/admin/dashboard">
              <ArrowLeft className="mr-2" />
              Back to Dashboard
            </Link>
        </Button>
      </div>
      <p className="text-muted-foreground">
        Manage your CampusConnect subscription and view usage details.
      </p>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
            <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="font-headline text-2xl">Your Current Plan</CardTitle>
                            <CardDescription>You are currently on the {planDetails.name}.</CardDescription>
                        </div>
                        <div className="text-right">
                            <p className="text-3xl font-bold text-primary">{planDetails.price}</p>
                            <p className="text-sm text-muted-foreground">per {planDetails.period}</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <ul className="space-y-2 text-sm">
                        {planDetails.features.map(feature => (
                            <li key={feature} className="flex items-center gap-2">
                                <CheckCircle className="h-4 w-4 text-green-500" />
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>
                     <Separator />
                     <p className="text-sm text-muted-foreground">
                        Your plan will automatically renew on <span className="font-semibold text-foreground">{planDetails.nextBillingDate}</span>.
                    </p>
                </CardContent>
                <CardFooter className="flex-col sm:flex-row gap-2">
                    <Button size="lg" className="w-full sm:w-auto">
                        <Zap className="mr-2" />
                        Upgrade Plan
                    </Button>
                    <Button variant="outline" className="w-full sm:w-auto">Manage Billing</Button>
                </CardFooter>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle>Usage this month</CardTitle>
                    <CardDescription>Your current resource consumption.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {planDetails.usage.map(item => (
                        <div key={item.name} className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2 font-medium">
                                    {item.icon}
                                    <span>{item.name}</span>
                                </div>
                                <span className="text-muted-foreground">{item.current} / {item.max}</span>
                            </div>
                            <Progress value={(item.current / item.max) * 100} />
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>

        <div className="space-y-6">
             {isMasterAdmin && (
              <Card>
                <CardHeader>
                  <CardTitle>Master Fee Module Controls</CardTitle>
                  <CardDescription>
                    Globally enable or disable optional fee modules. This will affect all students.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between rounded-lg border p-3">
                    <Label htmlFor="hostel-fee-switch" className="font-medium">
                      Enable Hostel Fee Module
                    </Label>
                    <Switch
                      id="hostel-fee-switch"
                      checked={isHostelFeeEnabled}
                      onCheckedChange={setIsHostelFeeEnabled}
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-lg border p-3">
                    <Label htmlFor="bus-fee-switch" className="font-medium">
                      Enable Bus Fee Module
                    </Label>
                    <Switch
                      id="bus-fee-switch"
                      checked={isBusFeeEnabled}
                      onCheckedChange={setIsBusFeeEnabled}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                    <Button className="w-full" onClick={handleSaveSettings}>Save Global Settings</Button>
                </CardFooter>
              </Card>
            )}
        </div>
      </div>
    </div>
  );
}
