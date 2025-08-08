"use client";

import { useState, useEffect, useMemo } from 'react';
import type { Worker } from '@/lib/types';
import { mockWorkers, jobTypes } from '@/lib/data';
import WorkerCard from '@/components/worker-card';
import AiSuggestions from '@/components/ai-suggestions';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase, MapPin, Search, Clock, Users } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const [availability, setAvailability] = useState('any'); // '10', '30', '60', '120', '1440', '10080', 'any'

  const [appliedSearchTerm, setAppliedSearchTerm] = useState('');
  const [userCoords, setUserCoords] = useState<{lat: number; lng: number} | null>(null);

  const handleSearch = () => {
    setIsLoading(true);
    setAppliedSearchTerm(searchTerm);
    // In a real app, you might trigger a new fetch here.
    // For this mock version, filtering happens in useMemo.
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
          setUserCoords({ lat: 34.0522, lng: -118.2437 }); 
        }
      );
    } else {
       // Default to a central location if geolocation is not supported
       setUserCoords({ lat: 34.0522, lng: -118.2437 });
    }

    // Simulate initial data load
    setTimeout(() => {
        setWorkers(mockWorkers);
        setIsLoading(false);
    }, 1000);
  }, []);

  const filteredWorkers = useMemo(() => {
    return workers
      .filter(worker => {
        const searchTermMatch = appliedSearchTerm === '' || worker.jobType.toLowerCase().includes(appliedSearchTerm.toLowerCase());
        const locationMatch = location === '' || worker.city.toLowerCase().includes(location.toLowerCase()) || worker.pincode.includes(location);
        const availabilityMatch = availability === 'any' || worker.availableInMinutes <= parseInt(availability);
        return searchTermMatch && locationMatch && availabilityMatch;
      })
      .sort((a, b) => a.rating > b.rating ? -1 : 1); // Mock sorting by rating
  }, [workers, appliedSearchTerm, location, availability]);
  
  useEffect(() => {
      // Simulate network delay for filtering
      setIsLoading(true);
      const timer = setTimeout(() => {
          setIsLoading(false);
      }, 500);
      return () => clearTimeout(timer);
  }, [appliedSearchTerm, location, availability]);


  const updateJobTypeFromSuggestion = (newJobType: string) => {
    setSearchTerm(newJobType);
    setAppliedSearchTerm(newJobType);
  };

  return (
    <main className="flex min-h-screen flex-col items-center bg-background font-body p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-7xl">
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-2">
            <Briefcase className="w-8 h-8 text-primary" />
            <h1 className="text-4xl sm:text-5xl font-bold text-primary-dark font-headline">
              Local Labor Now
            </h1>
          </div>
          <p className="text-muted-foreground mt-2 text-lg">
            Find trusted blue-collar workers in your area.
          </p>
        </header>

        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="text-primary"/>
              Find a Worker
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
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
                 <label htmlFor="availability" className="text-sm font-medium text-muted-foreground">Available Within</label>
                 <Select value={availability} onValueChange={setAvailability}>
                   <SelectTrigger id="availability" className="w-full">
                    <Clock className="h-5 w-5 text-muted-foreground mr-2"/>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Time</SelectItem>
                    <SelectItem value="10">10 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                    <SelectItem value="240">4 hours</SelectItem>
                    <SelectItem value="480">8 hours</SelectItem>
                    <SelectItem value="1440">1 day</SelectItem>
                    <SelectItem value="10080">1 week</SelectItem>
                  </SelectContent>
                </Select>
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
                                <Skeleton className="h-5 w-1/3" />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        ) : filteredWorkers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredWorkers.map(worker => (
              <WorkerCard key={worker.id} worker={worker} userCoords={userCoords} />
            ))}
          </div>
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
