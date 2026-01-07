
'use client';

import { useState, useEffect, useCallback } from 'react';
import getYouTubeVideos, { type YouTubeVideoResult } from '@/app/actions/get-youtube-videos';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Youtube, AlertTriangle } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from './ui/label';

interface YouTubeCarouselProps {
  searchQuery: string;
}

const YouTubeCarousel: React.FC<YouTubeCarouselProps> = ({ searchQuery }) => {
  const [videoIds, setVideoIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progLang, setProgLang] = useState('default');
  const [spokenLang, setSpokenLang] = useState('default');

  const fetchVideos = useCallback(async () => {
    setLoading(true);
    setError(null);
    let fullQuery = searchQuery;

    if (progLang !== 'default') {
      fullQuery += ` ${progLang}`;
    }
    if (spokenLang !== 'default') {
      fullQuery += ` in ${spokenLang}`;
    }

    try {
      const result: YouTubeVideoResult = await getYouTubeVideos(fullQuery);
      if (result.error) {
        setError(result.error);
        setVideoIds([]);
      } else {
        setVideoIds(result.videoIds || []);
      }
    } catch (e) {
      console.error('Failed to fetch YouTube videos:', e);
      setError('An unexpected error occurred.');
      setVideoIds([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, progLang, spokenLang]);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex space-x-4">
          <Skeleton className="h-48 w-full rounded-lg" />
        </div>
      );
    }
    
    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-48 rounded-lg border-2 border-dashed border-destructive/50 bg-destructive/10 text-destructive">
            <AlertTriangle className="h-10 w-10 mb-2" />
            <p className="font-bold">{error}</p>
        </div>
      );
    }

    if (videoIds.length > 0) {
      return (
        <Carousel
          opts={{
              align: 'start',
              loop: false,
          }}
          className="w-full"
        >
          <CarouselContent>
            {videoIds.map((id) => (
              <CarouselItem key={id}>
                <div className="p-1">
                  <div className="overflow-hidden border-border/60 rounded-lg">
                    <div className="flex aspect-video items-center justify-center p-0">
                      <iframe
                        src={`https://www.youtube.com/embed/${id}`}
                        title="YouTube video player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full"
                      ></iframe>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="-ml-2" />
          <CarouselNext className="-mr-2" />
        </Carousel>
      );
    }

    return (
        <div className="flex flex-col items-center justify-center h-48 rounded-lg border-2 border-dashed border-border text-muted-foreground">
            <Youtube className="h-10 w-10 mb-2" />
            <p>No video explanations found.</p>
            <p className="text-xs">Try adjusting your filters.</p>
        </div>
    );
  };


  return (
    <CardContent className="p-4 md:p-6">
        {renderContent()}
        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <div className="grid w-full max-w-sm items-center gap-1.5">
              <Label htmlFor="prog-lang">Programming Language</Label>
              <Select value={progLang} onValueChange={setProgLang}>
                  <SelectTrigger id="prog-lang">
                      <SelectValue placeholder="Default" />
                  </SelectTrigger>
                  <SelectContent>
                      <SelectItem value="default">Default</SelectItem>
                      <SelectItem value="c++">C++</SelectItem>
                      <SelectItem value="java">Java</SelectItem>
                      <SelectItem value="python">Python</SelectItem>
                      <SelectItem value="javascript">JavaScript</SelectItem>
                  </SelectContent>
              </Select>
          </div>
           <div className="grid w-full max-w-sm items-center gap-1.5">
              <Label htmlFor="spoken-lang">Spoken Language</Label>
               <Select value={spokenLang} onValueChange={setSpokenLang}>
                  <SelectTrigger id="spoken-lang">
                      <SelectValue placeholder="Default" />
                  </SelectTrigger>
                  <SelectContent>
                      <SelectItem value="default">Default</SelectItem>
                      <SelectItem value="hindi">Hindi</SelectItem>
                      <SelectItem value="english">English</SelectItem>
                  </SelectContent>
              </Select>
          </div>
        </div>
    </CardContent>
  );
};

export default YouTubeCarousel;
