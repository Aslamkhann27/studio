
"use client";

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Briefcase, Key, Mail, User, ArrowLeft } from "lucide-react";
import Link from 'next/link';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 48 48"
  >
    <path
      fill="#FFC107"
      d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039L38.802 8.841C34.553 5.106 29.613 3 24 3C11.318 3 3 12.318 3 24s8.318 21 21 21s21-9.318 21-21c0-1.326-.134-2.618-.389-3.917z"
    />
    <path
      fill="#FF3D00"
      d="M6.306 14.691c-1.321 2.356-2.096 5.08-2.096 8.029c0 2.949.775 5.673 2.096 8.029L12.07 24.891c-.41-1.321-.638-2.736-.638-4.21s.227-2.889.638-4.21L6.306 14.691z"
    />
    <path
      fill="#4CAF50"
      d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-5.657-5.657c-1.746 1.12-3.921 1.776-6.223 1.776c-3.928 0-7.382-1.921-9.498-4.83l-5.694 5.77C10.743 39.887 16.897 44 24 44z"
    />
    <path
      fill="#1976D2"
      d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.16-4.082 5.571l5.657 5.657C42.488 34.69 44 30.057 44 24c0-1.326-.134-2.618-.389-3.917z"
    />
  </svg>
);


export default function LoginPage() {

  const [isLoading, setIsLoading] = useState(false);
  const [userType, setUserType] = useState('hirer');

  const handleGoogleSignIn = () => {
    setIsLoading(true);
    // Mock Google sign-in
    console.log('Attempting Google Sign-in with user type:', userType);
    setTimeout(() => {
        alert('Google Sign-in clicked! (This is a mock action)');
        setIsLoading(false);
    }, 1000);
  };
  
  const handleAuthAction = (action: 'signin' | 'signup') => (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
     // Mock Auth action
    console.log(`Attempting ${action} as ${userType}`);
    setTimeout(() => {
        alert(`${action === 'signin' ? 'Sign-in' : 'Sign-up'} clicked! (This is a mock action)`);
        setIsLoading(false);
    }, 1000);
  }

  const UserTypeSelector = () => (
     <div className="space-y-3">
        <Label>I am a:</Label>
        <RadioGroup defaultValue="hirer" value={userType} className="grid grid-cols-2 gap-4" onValueChange={setUserType}>
            <div>
                <RadioGroupItem value="hirer" id="hirer-signin" className="peer sr-only" />
                <Label htmlFor="hirer-signin" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                    Hirer
                </Label>
            </div>
             <div>
                <RadioGroupItem value="worker" id="worker-signin" className="peer sr-only" />
                <Label htmlFor="worker-signin" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                    Worker
                </Label>
            </div>
        </RadioGroup>
    </div>
  );

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-6 lg:p-8">
        <div className="absolute top-4 left-4">
            <Button asChild variant="ghost">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Home
                </Link>
            </Button>
        </div>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2">
                <Briefcase className="w-8 h-8 text-primary" />
                <h1 className="text-4xl font-bold font-headline">
                Local Labor Now
                </h1>
            </div>
        </div>
        <Tabs defaultValue="sign-in" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="sign-in">Sign In</TabsTrigger>
            <TabsTrigger value="sign-up">Sign Up</TabsTrigger>
          </TabsList>
          <TabsContent value="sign-in">
            <Card>
              <CardHeader>
                <CardTitle>Sign In</CardTitle>
                <CardDescription>
                  Access your account to find and hire workers.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleAuthAction('signin')}>
              <CardContent className="space-y-4">
                <UserTypeSelector />
                <div className="space-y-2">
                    <Label htmlFor="email-signin">Email</Label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input id="email-signin" type="email" placeholder="m@example.com" required className="pl-10" />
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password-signin">Password</Label>
                    <div className="relative">
                        <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input id="password-signin" type="password" required className="pl-10"/>
                    </div>
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-4">
                <Button className="w-full" type="submit" disabled={isLoading}>
                    {isLoading ? 'Signing In...' : 'Sign In'}
                </Button>
                 <Button variant="outline" className="w-full" type="button" onClick={handleGoogleSignIn} disabled={isLoading}>
                  <GoogleIcon className="mr-2 h-5 w-5" />
                  Sign In with Google
                </Button>
              </CardFooter>
              </form>
            </Card>
          </TabsContent>
          <TabsContent value="sign-up">
            <Card>
              <CardHeader>
                <CardTitle>Sign Up</CardTitle>
                <CardDescription>
                  Create an account to start hiring or find work.
                </CardDescription>
              </CardHeader>
               <form onSubmit={handleAuthAction('signup')}>
              <CardContent className="space-y-4">
                 <div className="space-y-3">
                    <Label>I want to:</Label>
                    <RadioGroup defaultValue="hirer" value={userType} className="grid grid-cols-2 gap-4" onValueChange={setUserType}>
                        <div>
                            <RadioGroupItem value="hirer" id="hirer-signup" className="peer sr-only" />
                            <Label htmlFor="hirer-signup" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                Hire Workers
                            </Label>
                        </div>

                         <div>
                            <RadioGroupItem value="worker" id="worker-signup" className="peer sr-only" />
                            <Label htmlFor="worker-signup" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                Find a Job
                            </Label>
                        </div>
                    </RadioGroup>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="name-signup">Full Name</Label>
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input id="name-signup" placeholder="John Doe" required className="pl-10"/>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email-signup">Email</Label>
                     <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input id="email-signup" type="email" placeholder="m@example.com" required className="pl-10"/>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password-signup">Password</Label>
                     <div className="relative">
                        <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input id="password-signup" type="password" required className="pl-10"/>
                    </div>
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-4">
                <Button className="w-full" type="submit" disabled={isLoading}>
                    {isLoading ? 'Creating Account...' : 'Create Account'}
                </Button>
                <Button variant="outline" className="w-full" type="button" onClick={handleGoogleSignIn} disabled={isLoading}>
                  <GoogleIcon className="mr-2 h-5 w-5" />
                  Sign Up with Google
                </Button>
              </CardFooter>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}

    