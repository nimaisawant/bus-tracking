# CampusBus Tracking App - Phase 3 Implementation Plan

This document outlines the modifications required to shift the Map Routing responsibility from the Driver to the Administrator, ensuring stricter central control of bus routes.

## 1. Admin Control Shift (Visual Route Building)
### `AdminDashboard.jsx` Additions
- **Embedded Route Builder:** We will embed an interactive Leaflet mapping component directly into the Admin dashboard.
- **Workflow:** 
  1. The Admin fills out the new Driver details (Name, Username, Password, Bus ID).
  2. Before submitting, the Admin clicks on the embedded map to "drop pins" defining the exact route stops for that driver.
  3. When the Admin clicks "Register", the system will instantly push the Driver, the Bus configuration, and the Route Stops to the database.

## 2. Simplification of Driver UI
### `DriverMap.jsx` Refactor
- We will completely remove the custom "map clicking" and stop building features from the Driver application.
- The Driver interface will revert to being a straightforward, distraction-free environment containing only a "Start Trip" and "End Trip" button.
- When the driver logs in, they will simply see the pre-defined route stops that the Admin assigned to them.

## 3. Real-Time Tracking Architecture Note
- **Dynamic Transmission Details:** The application natively utilizes WebSockets and HTML5 Geolocation (`navigator.geolocation.watchPosition`).
- Real-world dynamic performance can be validated by opening the Driver page on a physical laptop/smartphone and moving physically. The application checks the GPS transceiver hardware continuously and broadcasts X/Y transformations to any connected Student screens instantly.

---
**Please review this file and add any comments you have!**
