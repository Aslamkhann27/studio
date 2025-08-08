"use client";

import { useState, useEffect } from 'react';
import { suggestRelatedSkills } from '@/ai/flows/suggest-related-skills';
import { Button } from '@/components/ui/button';
import { Loader2, Wand2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface AiSuggestionsProps {
  searchTerm: string;
  onSuggestionClick: (suggestion: string) => void;
}

export default function AiSuggestions({ searchTerm, onSuggestionClick }: AiSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (searchTerm) {
      const fetchSuggestions = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const result = await suggestRelatedSkills({ originalSearchTerm: searchTerm });
          setSuggestions(result.suggestedSkills);
        } catch (err) {
          setError('Could not fetch suggestions.');
          console.error(err);
        } finally {
          setIsLoading(false);
        }
      };

      fetchSuggestions();
    }
  }, [searchTerm]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center space-x-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Looking for related skills...</span>
      </div>
    );
  }

  if (error) {
    return <p className="text-destructive">{error}</p>;
  }

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div className="p-4 bg-secondary/50 rounded-lg">
      <h4 className="font-semibold text-center text-foreground mb-3 flex items-center justify-center gap-2">
        <Wand2 className="h-5 w-5 text-primary" />
        Maybe try one of these?
      </h4>
      <div className="flex flex-wrap gap-2 justify-center">
        {suggestions.map((suggestion) => (
          <Button
            key={suggestion}
            variant="outline"
            size="sm"
            onClick={() => onSuggestionClick(suggestion)}
            className="bg-background hover:bg-accent hover:text-accent-foreground"
          >
            {suggestion}
          </Button>
        ))}
      </div>
    </div>
  );
}
