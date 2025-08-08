
"use client";

import { useParams, notFound } from 'next/navigation';
import Image from 'next/image';
import { mockWorkers } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Star, MapPin, Clock, Phone, Award, MessageSquare, Briefcase, MessageCircle, Laptop } from 'lucide-react';
import Link from 'next/link';

const RatingStars = ({ rating }: { rating: number }) => {
  const totalStars = 5;
  return (
    <div className="flex items-center">
      {[...Array(totalStars)].map((_, i) => (
        <Star
          key={i}
          className={`h-5 w-5 ${
            i < Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
          }`}
        />
      ))}
      <span className="ml-2 text-sm text-muted-foreground">({rating.toFixed(1)})</span>
    </div>
  );
};

const formatArrivalTime = (minutes: number) => {
    if (minutes === 0) return 'Available now';
    if (minutes < 60) return `Typically arrives in ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (hours < 24) {
      return `Typically arrives in ~${hours}h ${remainingMinutes > 0 ? `${remainingMinutes}m` : ''}`.trim();
    }
    const days = Math.floor(hours / 24);
    return `Typically arrives in ~${days}d`;
}

export default function WorkerProfilePage() {
  const params = useParams();
  const workerId = params.id;

  const worker = mockWorkers.find(w => w.id === workerId);

  if (!worker) {
    notFound();
  }
  
  const isRemote = worker.workMode === 'remote';

  return (
    <div className="bg-background min-h-screen">
       <header className="bg-card border-b py-4">
        <div className="container mx-auto max-w-5xl px-4 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-primary">
            <Briefcase className="w-7 h-7" />
            <h1 className="text-2xl font-bold font-headline">
              Local Labor Now
            </h1>
          </Link>
          <Button asChild variant="outline">
            <Link href="/">Back to Search</Link>
          </Button>
        </div>
      </header>
      <main className="container mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Left Column */}
            <div className="md:col-span-1 space-y-6">
                <Card className="overflow-hidden shadow-lg">
                     <Image
                        src={worker.photoUrl}
                        alt={`Profile photo of ${worker.name}`}
                        width={400}
                        height={400}
                        className="object-cover w-full h-auto aspect-square"
                        data-ai-hint="person portrait"
                    />
                    <CardHeader className="p-4">
                        <CardTitle className="text-3xl font-bold">{worker.name}</CardTitle>
                        <p className="text-lg text-muted-foreground">{worker.jobType}</p>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <RatingStars rating={worker.rating} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-xl">Contact Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                         <div className="flex items-center gap-3">
                            {isRemote ? <Laptop className="h-5 w-5 shrink-0 text-primary" /> : <MapPin className="h-5 w-5 shrink-0 text-primary" />}
                            <span className="text-muted-foreground">{isRemote ? `Remote (${worker.city})` : worker.location}</span>
                        </div>
                         {!isRemote && (
                             <div className="flex items-center gap-3">
                                <Clock className="h-5 w-5 shrink-0 text-primary" />
                                <span className="text-muted-foreground">{formatArrivalTime(worker.availableInMinutes)}</span>
                            </div>
                         )}
                         <div className="flex items-center gap-3">
                           <Phone className="h-5 w-5 shrink-0 text-primary" />
                           <span className="text-muted-foreground">₹{worker.hourlyRate}/hr</span>
                        </div>
                    </CardContent>
                    <CardFooter className="grid grid-cols-2 gap-4">
                         <Button asChild className="w-full">
                            <a href={`tel:${worker.phone}`}>
                                <Phone className="mr-2 h-4 w-4" />
                                Call Now
                            </a>
                        </Button>
                        <Button asChild className="w-full" variant="outline">
                            <a href={`sms:${worker.phone}`}>
                                <MessageCircle className="mr-2 h-4 w-4" />
                                Message
                            </a>
                        </Button>
                    </CardFooter>
                </Card>
            </div>

            {/* Right Column */}
            <div className="md:col-span-2 space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-xl">Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-start gap-3">
                            <Badge variant={worker.workMode === 'remote' ? 'secondary' : 'outline'} className="capitalize">{worker.workMode}</Badge>
                        </div>
                        <div className="flex items-center gap-3">
                            <Award className="h-5 w-5 text-primary" />
                            <span className="font-semibold">{worker.experience} years of experience</span>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-2">Skills</h4>
                            <div className="flex flex-wrap gap-2">
                                {worker.skills.map(skill => (
                                    <Badge key={skill} variant="secondary">{skill}</Badge>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                 <Card>
                    <CardHeader>
                        <CardTitle className="text-xl">Reviews ({worker.reviews.length})</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {worker.reviews.length > 0 ? (
                            worker.reviews.map((review, index) => (
                                <div key={index}>
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="font-semibold">{review.reviewer}</p>
                                        <RatingStars rating={review.rating} />
                                    </div>
                                    <p className="text-muted-foreground italic">&quot;{review.comment}&quot;</p>
                                    {index < worker.reviews.length - 1 && <Separator className="mt-4"/>}
                                </div>
                            ))
                        ) : (
                             <div className="text-center py-8 text-muted-foreground">
                                <MessageSquare className="mx-auto h-8 w-8 mb-2" />
                                <p>No reviews yet for {worker.name}.</p>
                             </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
      </main>
    </div>
  );
}
