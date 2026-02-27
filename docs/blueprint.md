# **App Name**: FleetFlow Manager

## Core Features:

- User Authentication & Authorization: Secure JWT-based login for ADMIN and DRIVER roles, implementing role-based access control throughout the application.
- Driver Management: ADMIN users can add, view, update, and delete driver profiles, including personal and license details.
- Truck Management: ADMIN users can add, view, update, and delete truck details, tracking their specifications and current assignment status.
- Assignment Workflow: ADMIN users can efficiently assign available trucks to specific drivers and monitor the status of active assignments.
- Fuel Station Management: ADMIN users can manage a centralized list of petrol pump locations and their associated details.
- Real-time Fleet Tracking: Display the current locations of all assigned trucks on an interactive map, powered by Leaflet or Google Maps.
- AI-Powered Route & Delay Assistant: A generative AI tool that analyzes real-time traffic data to suggest optimal routes or warn of potential delays for active truck assignments.

## Style Guidelines:

- Dark color scheme for a professional and data-focused appearance, suitable for extended monitoring. Primary interactions and vital information will stand out effectively against this background.
- Primary color: A stable and trustworthy blue, providing a foundation for core UI elements (HEX: #1976D2).
- Background color: A very dark, desaturated blue-gray to create depth and contrast, maintaining focus on data (HEX: #20262A).
- Accent color: A vibrant yellow-orange to highlight critical actions, alerts, and active statuses, offering a dynamic contrast to the primary blue (HEX: #FBC02D).
- Body and headline font: 'Inter', a grotesque sans-serif, for a modern, objective, and highly legible text display across dashboards and detailed reports.
- Utilize a consistent set of crisp, minimalist line icons to represent different fleet elements like trucks, drivers, routes, fuel stations, and administrative controls.
- A dashboard-centric layout with a prominent interactive map area, supported by responsive components for easy data management and monitoring across various screen sizes.
- Subtle, fluid transitions for data updates on the map and between different dashboard views, ensuring a smooth and responsive user experience without being distracting.