'use server';
/**
 * @fileOverview An AI assistant for ADMIN users to analyze real-time traffic data,
 * suggest optimal routes, or warn of potential delays for active truck assignments.
 *
 * - adminRouteDelayAssistant - The main function to call the AI assistant.
 * - AdminRouteDelayAssistantInput - The input type for the assistant.
 * - AdminRouteDelayAssistantOutput - The return type for the assistant.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AdminRouteDelayAssistantInputSchema = z.object({
  truckId: z.string().describe('The unique identifier for the truck.'),
  currentLocation: z
    .string()
    .describe(
      'Current location of the truck, e.g., "latitude,longitude" or "123 Main St, Anytown".'
    ),
  destination: z
    .string()
    .describe(
      'Destination of the truck, e.g., "latitude,longitude" or "456 Oak Ave, Otherville".'
    ),
  currentRouteDescription: z
    .string()
    .describe(
      'A brief description of the current route the truck is taking, e.g., "I-5 South from Los Angeles to San Diego".'
    ),
  expectedArrivalTime: z
    .string()
    .datetime()
    .describe(
      'The original expected arrival time in ISO 8601 format, e.g., "2023-10-27T10:00:00Z".'
    ),
});
export type AdminRouteDelayAssistantInput = z.infer<
  typeof AdminRouteDelayAssistantInputSchema
>;

const AdminRouteDelayAssistantOutputSchema = z.object({
  analysis: z
    .string()
    .describe(
      'A comprehensive analysis of the route, including traffic conditions, potential issues, and overall status.'
    ),
  optimalRouteSuggestion: z
    .string()
    .optional()
    .describe(
      'An alternative route suggestion if the current route is suboptimal, including reasons why it is better.'
    ),
  potentialDelays: z
    .array(
      z.object({
        cause: z.string(),
        estimatedDurationMinutes: z.number(),
      })
    )
    .optional()
    .describe(
      'A list of potential delays, their causes, and estimated durations in minutes.'
    ),
  newEstimatedArrivalTime: z
    .string()
    .datetime()
    .optional()
    .describe(
      'A revised estimated arrival time in ISO 8601 format, if a delay or new route affects it.'
    ),
});
export type AdminRouteDelayAssistantOutput = z.infer<
  typeof AdminRouteDelayAssistantOutputSchema
>;

const getRealtimeTrafficData = ai.defineTool(
  {
    name: 'getRealtimeTrafficData',
    description: 'Fetches real-time traffic conditions for a given route.',
    inputSchema: z.object({
      startLocation: z
        .string()
        .describe(
          'The starting point of the route (e.g., "latitude,longitude" or "address").'
        ),
      endLocation: z
        .string()
        .describe(
          'The ending point of the route (e.g., "latitude,longitude" or "address").'
        ),
      routeDescription: z
        .string()
        .describe(
          'A description of the specific route to check traffic for (e.g., "I-5 South").'
        ),
    }),
    outputSchema: z.object({
      trafficConditions: z.string().describe('Detailed real-time traffic conditions.'),
      estimatedDelayMinutes: z
        .number()
        .optional()
        .describe('Estimated delay in minutes due to traffic.'),
    }),
  },
  async ({ startLocation, endLocation, routeDescription }) => {
    // Mock implementation for real-time traffic data.
    // In a real application, this would call an external API (e.g., Google Maps Traffic API).
    console.log(
      `Mocking traffic data for route from ${startLocation} to ${endLocation} via ${routeDescription}`
    );

    // Simulate different traffic scenarios
    if (routeDescription.toLowerCase().includes('i-5 south')) {
      if (Math.random() < 0.7) {
        // 70% chance of heavy traffic
        return {
          trafficConditions:
            'Heavy congestion reported on I-5 South near downtown. Expect slowdowns.',
          estimatedDelayMinutes: 30,
        };
      } else {
        return {
          trafficConditions: 'Traffic on I-5 South is flowing smoothly.',
        };
      }
    } else if (routeDescription.toLowerCase().includes('highway')) {
      return {
        trafficConditions:
          'Moderate traffic on the highway, some minor slowdowns but no significant delays.',
        estimatedDelayMinutes: 10,
      };
    } else {
      return {
        trafficConditions: 'Traffic conditions are currently clear.',
      };
    }
  }
);

const routeDelayPrompt = ai.definePrompt({
  name: 'routeDelayPrompt',
  input: { schema: AdminRouteDelayAssistantInputSchema },
  output: { schema: AdminRouteDelayAssistantOutputSchema },
  tools: [getRealtimeTrafficData],
  system: `You are an AI-powered fleet management assistant for a transport company. Your task is to analyze truck assignments, real-time traffic data, and provide insights on optimal routes or potential delays.
Use the 'getRealtimeTrafficData' tool to gather current traffic information for the given route.
Always provide a comprehensive 'analysis'. If the traffic data indicates significant delays or suboptimal conditions, suggest an 'optimalRouteSuggestion' and details in 'potentialDelays'. If the estimated arrival time is affected, provide a 'newEstimatedArrivalTime' in ISO 8601 format.

Input details:
Truck ID: {{{truckId}}}
Current Location: {{{currentLocation}}}
Destination: {{{destination}}}
Current Route Description: {{{currentRouteDescription}}}
Original Expected Arrival Time: {{{expectedArrivalTime}}}`,
});

const adminRouteDelayAssistantFlow = ai.defineFlow(
  {
    name: 'adminRouteDelayAssistantFlow',
    inputSchema: AdminRouteDelayAssistantInputSchema,
    outputSchema: AdminRouteDelayAssistantOutputSchema,
  },
  async (input) => {
    const { output } = await routeDelayPrompt(input);
    return output!;
  }
);

export async function adminRouteDelayAssistant(
  input: AdminRouteDelayAssistantInput
): Promise<AdminRouteDelayAssistantOutput> {
  return adminRouteDelayAssistantFlow(input);
}
