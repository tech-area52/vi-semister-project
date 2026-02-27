"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, AlertTriangle, CheckCircle2, Route, Clock } from "lucide-react";
import { adminRouteDelayAssistant, AdminRouteDelayAssistantOutput } from '@/ai/flows/admin-route-delay-assistant';
import { Assignment } from '@/lib/mock-db';
import { useToast } from '@/hooks/use-toast';

export function AiRouteAssistant({ assignments }: { assignments: Assignment[] }) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AdminRouteDelayAssistantOutput | null>(null);
  const { toast } = useToast();

  const handleAnalyze = async (assignment: Assignment) => {
    setIsAnalyzing(true);
    try {
      const result = await adminRouteDelayAssistant({
        truckId: assignment.truckId,
        currentLocation: "34.0522,-118.2437",
        destination: assignment.destination,
        currentRouteDescription: "I-5 South via Los Angeles",
        expectedArrivalTime: assignment.expectedEndTime
      });
      setAnalysis(result);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "AI Analysis Failed",
        description: "Could not fetch traffic insights at this time."
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Card className="border-primary/20 bg-primary/5 shadow-xl shadow-primary/5">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2 mb-1">
          <div className="p-1.5 rounded-lg bg-primary/20 text-primary">
            <Sparkles className="size-4" />
          </div>
          <CardTitle className="text-lg font-headline">Route Intelligence</CardTitle>
        </div>
        <CardDescription className="text-xs">
          GenAI powered real-time traffic & delay prediction.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!analysis && !isAnalyzing && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Select an active assignment to analyze potential bottlenecks.</p>
            {assignments.map(a => (
               <Button
                key={a.id}
                variant="outline"
                className="w-full justify-start text-xs border-primary/20 hover:bg-primary/10"
                onClick={() => handleAnalyze(a)}
               >
                 <Route className="mr-2 size-3 text-primary" />
                 Analyze: {a.truckId} to {a.destination}
               </Button>
            ))}
          </div>
        )}

        {isAnalyzing && (
          <div className="flex flex-col items-center justify-center py-8 space-y-3">
            <Loader2 className="size-8 text-primary animate-spin" />
            <p className="text-xs font-medium text-muted-foreground animate-pulse">Syncing satellite traffic data...</p>
          </div>
        )}

        {analysis && !isAnalyzing && (
          <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-500">
            <div className="p-3 rounded-lg bg-background/50 border border-border">
              <h5 className="text-[10px] font-bold uppercase tracking-widest text-primary mb-2">Live Analysis</h5>
              <p className="text-xs leading-relaxed">{analysis.analysis}</p>
            </div>

            {analysis.potentialDelays && analysis.potentialDelays.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-[10px] font-bold uppercase tracking-widest text-accent flex items-center gap-1">
                  <AlertTriangle className="size-3" /> Potential Delays
                </h5>
                {analysis.potentialDelays.map((delay, idx) => (
                  <div key={idx} className="flex justify-between items-center p-2 rounded bg-destructive/5 border border-destructive/10 text-[11px]">
                    <span className="font-medium">{delay.cause}</span>
                    <span className="text-destructive font-bold">+{delay.estimatedDurationMinutes}m</span>
                  </div>
                ))}
              </div>
            )}

            {analysis.optimalRouteSuggestion && (
              <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                <h5 className="text-[10px] font-bold uppercase tracking-widest text-emerald-500 mb-1 flex items-center gap-1">
                  <CheckCircle2 className="size-3" /> Optimal Suggestion
                </h5>
                <p className="text-[11px] leading-relaxed italic">{analysis.optimalRouteSuggestion}</p>
              </div>
            )}

            <Button
              variant="ghost"
              size="sm"
              className="w-full text-[10px] h-8 text-muted-foreground hover:text-foreground"
              onClick={() => setAnalysis(null)}
            >
              Reset Analysis
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}