
import Image from 'next/image';
import type { Worker } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, MapPin, Clock, Phone, PersonStanding, Laptop, Briefcase } from 'lucide-react';
import { getDistance } from '@/lib/utils';
import Link from 'next/link';

interface WorkerCardProps {
  worker: Worker;
  userCoords: { lat: number; lng: number } | null;
}

const RatingStars = ({ rating }: { rating: number }) => {
  const totalStars = 5;
  return (
    <div className="flex items-center">
      {[...Array(totalStars)].map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
          }`}
        />
      ))}
      <span className="ml-1 text-xs text-muted-foreground">({rating.toFixed(1)})</span>
    </div>
  );
};

const formatArrivalTime = (minutes: number) => {
    if (minutes === 0) return 'Available now';
    if (minutes < 60) return `Arrives in ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (hours < 24) {
      return `Arrives in ~${hours}h ${remainingMinutes > 0 ? `${remainingMinutes}m` : ''}`.trim();
    }
    const days = Math.floor(hours / 24);
    return `Arrives in ~${days}d`;
}

const WorkModeBadge = ({ workMode }: { workMode: Worker['workMode'] }) => {
    const icon = workMode === 'remote' ? <Laptop className="h-3 w-3" /> : <Briefcase className="h-3 w-3" />;
    const text = workMode.charAt(0).toUpperCase() + workMode.slice(1);
    return (
        <Badge variant="outline" className="flex items-center gap-1">
            {icon}
            <span>{text}</span>
        </Badge>
    )
}

export default function WorkerCard({ worker, userCoords }: WorkerCardProps) {
  
  const distance = userCoords && worker.workMode !== 'remote' ? getDistance(userCoords, worker.coords) : null;

  return (
     <Link href={`/worker/${worker.id}`} className="block">
        <Card className="flex flex-col overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 h-full">
            <CardHeader className="p-0 relative">
                <Image
                src={worker.photoUrl}
                alt={`Profile photo of ${worker.name}`}
                width={400}
                height={300}
                className="object-cover w-full h-48"
                data-ai-hint="person portrait"
                />
                <Badge variant="secondary" className="absolute top-2 right-2">{worker.jobType}</Badge>
            </CardHeader>
            <CardContent className="p-4 flex-grow space-y-2">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold font-headline truncate">{worker.name}</h3>
                    <RatingStars rating={worker.rating} />
                </div>
                 <div className="flex items-center justify-between">
                   <WorkModeBadge workMode={worker.workMode} />
                </div>
                
                <div className="text-sm text-muted-foreground space-y-1 pt-1">
                    {worker.workMode !== 'remote' && (
                        <>
                            <div className="flex items-center gap-1.5">
                                <Clock className="h-4 w-4 shrink-0 text-primary" />
                                <span>{formatArrivalTime(worker.availableInMinutes)}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <MapPin className="h-4 w-4 shrink-0 text-primary" />
                                <span>{worker.location}</span>
                            </div>
                        </>
                    )}
                     {worker.workMode === 'remote' && (
                        <div className="flex items-center gap-1.5">
                            <MapPin className="h-4 w-4 shrink-0 text-primary" />
                            <span>Available Remotely ({worker.city})</span>
                        </div>
                    )}
                    {distance !== null && (
                        <div className="flex items-center gap-1.5">
                            <PersonStanding className="h-4 w-4 shrink-0 text-primary" />
                            <span>{distance.toFixed(1)} km away</span>
                        </div>
                    )}
                </div>
            </CardContent>
            <CardFooter className="p-4 pt-0 flex justify-between items-center bg-gray-50/50 mt-auto">
                <p className="text-lg font-semibold text-primary">
                ₹{worker.hourlyRate}
                <span className="text-xs font-normal text-muted-foreground">/hr</span>
                </p>
                <Button size="sm" asChild>
                    <Link href={`/worker/${worker.id}`}>
                        View Profile
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    </Link>
  );
}
