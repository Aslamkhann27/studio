"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Briefcase, Key, Mail, User, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { auth, db } from "@/lib/firebase";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, onAuthStateChanged } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { Switch } from "@/components/ui/switch";

// Google Icon Component
const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039L38.802 8.841C34.553 5.106 29.613 3 24 3C11.318 3 3 12.318 3 24s8.318 21 21 21s21-9.318 21-21c0-1.326-.134-2.618-.389-3.917z"/>
    <path fill="#FF3D00" d="M6.306 14.691c-1.321 2.356-2.096 5.08-2.096 8.029c0 2.949.775 5.673 2.096 8.029L12.07 24.891c-.41-1.321-.638-2.736-.638-4.21s.227-2.889.638-4.21L6.306 14.691z"/>
    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-5.657-5.657c-1.746 1.12-3.921 1.776-6.223 1.776c-3.928 0-7.382-1.921-9.498-4.83l-5.694 5.77C10.743 39.887 16.897 44 24 44z"/>
    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.16-4.082 5.571l5.657 5.657C42.488 34.69 44 30.057 44 24c0-1.326-.134-2.618-.389-3.917z"/>
  </svg>
);

// Friendly Firebase error mapping
const getFriendlyError = (code: string) => {
  switch (code) {
    case "auth/user-not-found": return "No account found with that email.";
    case "auth/wrong-password": return "Incorrect password.";
    case "auth/email-already-in-use": return "This email is already registered.";
    case "auth/invalid-email": return "Invalid email address.";
    case "auth/weak-password": return "Password should be at least 6 characters.";
    default: return "Something went wrong. Please try again.";
  }
};

export default function LoginPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [isWorker, setIsWorker] = useState(false);
  const [loadingSignIn, setLoadingSignIn] = useState(false);
  const [loadingSignUp, setLoadingSignUp] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) router.push("/");
    });
    return () => unsubscribe();
  }, [router]);

  // Google Sign-In
  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const userDoc = await getDoc(doc(db, "users", result.user.uid));

      if (!userDoc.exists()) {
        await setDoc(doc(db, "users", result.user.uid), {
          displayName: result.user.displayName,
          email: result.user.email,
          role: "client",
          createdAt: new Date(),
        });
      }

      toast({ title: "Signed in successfully!", description: `Welcome, ${result.user.displayName || "User"}!` });
      router.push("/");
    } catch (error: any) {
      console.error("Google SignIn Error:", error);
      toast({ title: "Error", description: getFriendlyError(error.code), variant: "destructive" });
    }
  };

  // Sign-In
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingSignIn(true);
    const form = e.target as HTMLFormElement;
    const email = (form.elements.namedItem("email-signin") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password-signin") as HTMLInputElement).value;

    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({ title: "Welcome back!", description: "Signed in successfully." });
      router.push("/");
    } catch (error: any) {
      console.error("SignIn Error:", error);
      toast({ title: "Error", description: getFriendlyError(error.code), variant: "destructive" });
    } finally {
      setLoadingSignIn(false);
    }
  };

  // Sign-Up
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingSignUp(true);
    const form = e.target as HTMLFormElement;
    const name = (form.elements.namedItem("name-signup") as HTMLInputElement).value;
    const email = (form.elements.namedItem("email-signup") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password-signup") as HTMLInputElement).value;

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      if (userCredential.user) {
        await updateProfile(userCredential.user, { displayName: name });
        await setDoc(doc(db, "users", userCredential.user.uid), {
          displayName: name,
          email,
          role: isWorker ? "worker" : "client",
          createdAt: new Date(),
        });
      }
      toast({ title: "Account created!", description: "Welcome to Local Labor Now." });
      router.push("/");
    } catch (error: any) {
      console.error("SignUp Error:", error);
      toast({ title: "Error", description: getFriendlyError(error.code), variant: "destructive" });
    } finally {
      setLoadingSignUp(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
       <div className="absolute top-4 left-4">
        <Button asChild variant="outline">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>
      </div>
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2">
            <Briefcase className="w-8 h-8 text-primary" />
            <h1 className="text-4xl sm:text-5xl font-bold text-primary-dark font-headline">
            Local Labor Now
            </h1>
        </div>
      </div>
      <Tabs defaultValue="signin" className="w-full max-w-md">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="signin">Sign In</TabsTrigger>
          <TabsTrigger value="signup">Sign Up</TabsTrigger>
        </TabsList>
        <TabsContent value="signin">
          <Card>
            <form onSubmit={handleSignIn}>
              <CardHeader>
                <CardTitle>Welcome Back</CardTitle>
                <CardDescription>Sign in to your account to continue.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-signin">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="email-signin" name="email-signin" type="email" placeholder="m@example.com" required className="pl-10" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-signin">Password</Label>
                   <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="password-signin" name="password-signin" type="password" required className="pl-10" />
                   </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button type="submit" className="w-full" disabled={loadingSignIn}>
                  {loadingSignIn ? "Signing In..." : "Sign In"}
                </Button>
                <div className="relative w-full">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
                    </div>
                </div>
                 <Button variant="outline" className="w-full" type="button" onClick={handleGoogleSignIn}>
                  <GoogleIcon className="mr-2 h-5 w-5" />
                  Sign in with Google
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
        <TabsContent value="signup">
          <Card>
            <form onSubmit={handleSignUp}>
              <CardHeader>
                <CardTitle>Create an Account</CardTitle>
                <CardDescription>Enter your details to get started.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="space-y-2">
                  <Label htmlFor="name-signup">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="name-signup" name="name-signup" placeholder="John Doe" required className="pl-10" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email-signup">Email</Label>
                   <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="email-signup" name="email-signup" type="email" placeholder="m@example.com" required className="pl-10" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-signup">Password</Label>
                   <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="password-signup" name="password-signup" type="password" required className="pl-10" />
                  </div>
                </div>
                <div className="flex items-center space-x-2 pt-2">
                    <Switch id="is-worker" checked={isWorker} onCheckedChange={setIsWorker} />
                    <Label htmlFor="is-worker">Register as a Worker</Label>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button type="submit" className="w-full" disabled={loadingSignUp}>
                    {loadingSignUp ? "Creating Account..." : "Create Account"}
                </Button>
                  <div className="relative w-full">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
                    </div>
                </div>
                 <Button variant="outline" className="w-full" type="button" onClick={handleGoogleSignIn}>
                  <GoogleIcon className="mr-2 h-5 w-5" />
                  Sign up with Google
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
