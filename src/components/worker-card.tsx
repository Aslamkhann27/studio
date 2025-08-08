import Image from 'next/image';
import type { Worker } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, MapPin, Clock, Phone } from 'lucide-react';

interface WorkerCardProps {
  worker: Worker;
  availabilityFilter: string;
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

export default function WorkerCard({ worker, availabilityFilter }: WorkerCardProps) {
  const isAvailableInTime = availabilityFilter !== 'any' && worker.availableInMinutes <= parseInt(availabilityFilter);

  return (
    <Card className="flex flex-col overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300">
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
      <CardContent className="p-4 flex-grow">
        <h3 className="text-lg font-bold font-headline truncate">{worker.name}</h3>
        <div className="flex items-center justify-between mt-1">
            <RatingStars rating={worker.rating} />
            {isAvailableInTime && (
                <Badge className="bg-green-100 text-green-800 border-green-200">
                    <Clock className="mr-1 h-3 w-3" />
                    Available
                </Badge>
            )}
        </div>
        <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1">
          <MapPin className="h-4 w-4 shrink-0" />
          {worker.location}
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between items-center bg-gray-50/50">
        <p className="text-lg font-semibold text-primary">
          ${worker.hourlyRate}
          <span className="text-xs font-normal text-muted-foreground">/hr</span>
        </p>
        <Button size="sm">
            <Phone className="mr-2 h-4 w-4" />
            Contact
        </Button>
      </CardFooter>
    </Card>
  );
}
