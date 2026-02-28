# Artist Performance Location Tracker

## Project Overview

Artists performing at multiple locations within a city often struggle to effectively communicate their schedules and venue details to their fans. Fans may find it challenging to track performance locations, dates, and times, leading to confusion and missed opportunities to attend events.

There is a need for a solution that enables artists to share their performance schedules and locations in a clear and interactive way, allowing fans to easily locate venues, view event details, and stay updated on upcoming performances.

## Core Features & Functionality

This project aims to solve the problem by providing the following features:

### 1. Interactive Map Integration
- **For Artists:** Input event details, including venue names, addresses, and performance times, which will automatically place a marker on an interactive map.
- **For Fans:** Access a centralized interactive map to view markers for each performance location, enabling them to explore venues geographically.

### 2. Event and Venue Management
- **Detailed Event Information:** Clicking on a map marker will display full event details (artist, time, date, description) with minimal effort from the user.
- **Geospatial Capabilities:** venues will be stored using GeoJSON coordinates (longitude, latitude) enabling radius-based searches and accurate map plotting.
- **Prevention of Duplicates:** The system ensures data integrity by employing compound database indexes to prevent duplicate events for the same artist at the same venue on the same date.

### 3. Role-Based Access Control
- **Artists:** Can register, authenticate securely, and are granted permissions to create, update, or delete their own events and venues.
- **Fans/Users:** Can create accounts to track their favorite artists, view the interactive map, and discover events easily without the clutter of a standard text-based feed.

## Technology Stack

- **Frontend:** React (powered by Vite) + Tailwind CSS v4 + Map library (e.g., Mapbox, Leaflet, or Google Maps API).
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (utilizing Mongoose for modeling, and `2dsphere` indexes for geographic queries).
- **Security:** JWT (JSON Web Tokens) for authentication, Bcrypt for password hashing.
