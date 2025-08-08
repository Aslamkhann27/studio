
"use client";

import { useState, useEffect, useMemo } from 'react';
import type { Worker, AppUser } from '@/lib/types';
import { mockWorkers, jobTypes } from '@/lib/data';
import WorkerCard from '@/components/worker-card';
import AiSuggestions from '@/components/ai-suggestions';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase, MapPin, Search, Clock, Users, IndianRupee, ArrowDownUp, Laptop, LogIn, LogOut, User } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Slider } from '@/components/ui/slider';
import { getDistance } from '@/lib/utils';
import Link from 'next/link';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


export default function Home() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<AppUser | null>(null);
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const [availability, setAvailability] = useState('any');
  const [workMode, setWorkMode] = useState<'all' | 'on-site' | 'remote'>('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [sortBy, setSortBy] = useState('rating');

  const [appliedSearchTerm, setAppliedSearchTerm] = useState('');
  const [appliedPriceRange, setAppliedPriceRange] = useState<[number, number]>([0, 1000]);
  const [userCoords, setUserCoords] = useState<{lat: number; lng: number} | null>(null);

  const handleSearch = () => {
    setIsLoading(true);
    setAppliedSearchTerm(searchTerm);
    setAppliedPriceRange(priceRange);
    // In a real app, you might trigger a new fetch here.
    // For this mock version, filtering happens in useMemo.
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser({
          uid: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName,
          photoURL: currentUser.photoURL,
        });
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast({
        title: "Signed Out",
        description: "You have been successfully signed out.",
      });
    } catch (error) {
       toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive"
      });
    }
  };


  useEffect(() => {
    // Get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Error getting user location:", error);
          // Default to a central location if permission is denied
          setUserCoords({ lat: 28.6139, lng: 77.2090 }); 
        }
      );
    } else {
       // Default to a central location if geolocation is not supported
       setUserCoords({ lat: 28.6139, lng: 77.2090 });
    }

    // Simulate initial data load
    setTimeout(() => {
        setWorkers(mockWorkers);
        setIsLoading(false);
    }, 1000);
  }, []);

  const filteredAndSortedWorkers = useMemo(() => {
    let filtered = workers
      .filter(worker => {
        const searchTermMatch = appliedSearchTerm === '' || worker.jobType.toLowerCase().includes(appliedSearchTerm.toLowerCase());
        const locationMatch = location === '' || worker.city.toLowerCase().includes(location.toLowerCase()) || worker.pincode.includes(location);
        const availabilityMatch = availability === 'any' || worker.availableInMinutes <= parseInt(availability);
        const priceMatch = worker.hourlyRate >= appliedPriceRange[0] && worker.hourlyRate <= appliedPriceRange[1];
        const workModeMatch = workMode === 'all' || worker.workMode === workMode || worker.workMode === 'hybrid';
        return searchTermMatch && locationMatch && availabilityMatch && priceMatch && workModeMatch;
      });

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.hourlyRate - b.hourlyRate;
        case 'price-desc':
          return b.hourlyRate - a.hourlyRate;
        case 'time':
           if (a.workMode === 'remote') return 1;
           if (b.workMode === 'remote') return -1;
          return a.availableInMinutes - b.availableInMinutes;
        case 'distance':
          if (userCoords) {
            if (a.workMode === 'remote') return 1;
            if (b.workMode === 'remote') return -1;
            const distA = getDistance(userCoords, a.coords);
            const distB = getDistance(userCoords, b.coords);
            return distA - distB;
          }
          return 0;
        case 'rating':
        default:
          return b.rating - a.rating;
      }
    });
  }, [workers, appliedSearchTerm, location, availability, appliedPriceRange, sortBy, userCoords, workMode]);
  
  useEffect(() => {
      // Simulate network delay for filtering
      setIsLoading(true);
      const timer = setTimeout(() => {
          setIsLoading(false);
      }, 500);
      return () => clearTimeout(timer);
  }, [appliedSearchTerm, location, availability, appliedPriceRange, sortBy, workMode]);


  const updateJobTypeFromSuggestion = (newJobType: string) => {
    setSearchTerm(newJobType);
    setAppliedSearchTerm(newJobType);
  };

  return (
    <main className="flex min-h-screen flex-col items-center bg-background font-body p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-7xl">
        <header className="flex justify-between items-center mb-8">
          <div className="text-center">
            <div className="inline-flex items-center gap-2">
              <Briefcase className="w-8 h-8 text-primary" />
              <h1 className="text-4xl sm:text-5xl font-bold text-primary-dark font-headline">
                Local Labor Now
              </h1>
            </div>
            <p className="text-muted-foreground mt-2 text-lg">
              Find trusted blue-collar and remote workers in your area.
            </p>
          </div>
           {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar>
                    <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
                    <AvatarFallback>{user.displayName ? user.displayName.charAt(0).toUpperCase() : <User />}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.displayName || 'User'}</p>
                    {user.email && <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild variant="outline">
              <Link href="/login">
                <LogIn className="mr-2 h-4 w-4" />
                Login / Sign Up
              </Link>
            </Button>
          )}
        </header>

        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="text-primary"/>
              Find a Worker
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 items-end">
              <div className="space-y-2">
                <label htmlFor="search-job" className="text-sm font-medium text-muted-foreground">Job Type</label>
                <div className="relative">
                   <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input id="search-job" placeholder="e.g., Electrician" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                </div>
              </div>
              <div className="space-y-2">
                 <label htmlFor="location" className="text-sm font-medium text-muted-foreground">Location</label>
                <div className="relative">
                   <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="location" placeholder="City or Pincode" value={location} onChange={(e) => setLocation(e.target.value)} className="pl-10" />
                </div>
              </div>
                <div className="space-y-2">
                    <label htmlFor="availability" className="text-sm font-medium text-muted-foreground">Availability</label>
                    <Select value={availability} onValueChange={setAvailability}>
                        <SelectTrigger id="availability" className="w-full">
                            <Clock className="h-5 w-5 text-muted-foreground mr-2"/>
                            <SelectValue placeholder="Select availability" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="any">Any Time</SelectItem>
                            <SelectItem value="0">Immediately</SelectItem>
                            <SelectItem value="60">Within 1 hour</SelectItem>
                            <SelectItem value="240">Within 4 hours</SelectItem>
                            <SelectItem value="1440">Within 24 hours</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
               <div className="space-y-2">
                 <label htmlFor="work-mode" className="text-sm font-medium text-muted-foreground">Work Mode</label>
                 <Select value={workMode} onValueChange={(value) => setWorkMode(value as any)}>
                   <SelectTrigger id="work-mode" className="w-full">
                    <Laptop className="h-5 w-5 text-muted-foreground mr-2"/>
                    <SelectValue placeholder="Select work mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="on-site">On-site</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                  </SelectContent>
                </Select>
              </div>
               <div className="space-y-2">
                 <label htmlFor="price-range" className="text-sm font-medium text-muted-foreground">Price Range (₹/hr)</label>
                 <div className='pt-2'>
                    <Slider
                        id="price-range"
                        max={1000}
                        step={50}
                        value={priceRange}
                        onValueChange={setPriceRange}
                        className="w-full"
                    />
                 </div>
                 <div className="flex justify-between text-xs text-muted-foreground">
                    <span>₹{priceRange[0]}</span>
                    <span>₹{priceRange[1]}</span>
                 </div>
              </div>
            </div>
             <div className="mt-6 flex justify-end">
                <Button onClick={handleSearch} className="w-full sm:w-auto">
                    <Search className="mr-2 h-4 w-4" /> Search
                </Button>
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                    <Card key={i} className="overflow-hidden">
                        <Skeleton className="h-48 w-full" />
                        <CardContent className="p-4">
                            <Skeleton className="h-6 w-3/4 mb-2" />
                            <Skeleton className="h-4 w-1/2 mb-4" />
                            <div className="flex justify-between items-center">
                                <Skeleton className="h-5 w-1/4" />
                                <Skeleton className="h-10 w-1/3" />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        ) : filteredAndSortedWorkers.length > 0 ? (
          <>
            <div className="flex justify-between items-center mb-4">
                <p className="text-sm text-muted-foreground">
                    Found {filteredAndSortedWorkers.length} workers
                </p>
                <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-auto sm:w-[200px]">
                        <ArrowDownUp className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="rating">Best Match</SelectItem>
                        <SelectItem value="price-asc">Price: Low to High</SelectItem>
                        <SelectItem value="price-desc">Price: High to Low</SelectItem>
                        <SelectItem value="time">Fastest Arrival</SelectItem>
                        <SelectItem value="distance">Closest Distance</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredAndSortedWorkers.map(worker => (
                <WorkerCard key={worker.id} worker={worker} userCoords={userCoords} />
                ))}
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <Users className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold text-foreground">No Workers Found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try adjusting your filters or search term.
            </p>
            {appliedSearchTerm && (
              <div className="mt-6">
                 <AiSuggestions searchTerm={appliedSearchTerm} onSuggestionClick={updateJobTypeFromSuggestion} />
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

    