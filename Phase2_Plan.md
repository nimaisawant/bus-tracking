# CampusBus Tracking App - Phase 2 Implementation Plan

This document outlines the upcoming enhancements to the Bus Tracking application, focusing on improving the user experience, expanding the database, and providing comprehensive admin controls.

## 1. Map Interaction Improvements
### Student Dashboard
- **Bus Selection Screen:** The Student Dashboard will no longer drop users directly onto a map. Instead, students will first see a "Select Bus" screen populated dynamically with the available live buses.
- **Fixed Zoom Behavior:** The `StudentMap` component's auto-zoom bug will be resolved. The map will orient itself on the first connection, but subsequently allow the student to freely pan and zoom without snapping back during every real-time data update.
- **Stop Visibility:** Map markers corresponding to the selected bus's `ROUTE_STOP` entries will be rendered, allowing students to visually see the path and next stops.

## 2. Driver Experience
### Driver Map
- **Route Visualization:** Drivers will be able to see the specific `ROUTE_STOP` markers assigned to their active route directly on their mapping interface, ensuring they follow the exact set path.

## 3. Expanded Database Mock Data
### `data.sql` Expansion
- We will expand the initial Database state to populate **5 distinct buses** (e.g., `BUS-101` through `BUS-505`).
- We will insert **5 active drivers** associated with these buses.
- We will create **5 separate routes** (Route A through Route E), each containing realistic geographic coordinates for 3 to 4 `ROUTE_STOP` entries.

## 4. Admin Management Powers
### REST Endpoints Added
- **`POST /api/auth/driver/signup`**: An endpoint allowing the secure creation of new driver accounts.
- **`POST /api/bus/stop`**: An endpoint to dynamically add new map stops.

### Admin Dashboard Updates
- **Driver Registration Form:** Admins will be equipped with a UI form to register new drivers natively from the interface (Name, Username, Password, Assigned Bus).
- **Stop Creation Form:** Admins will be able to add new bus stops on the fly by explicitly supplying Latitude and Longitude coordinates.

---
**Prepared for Review & Execution**
the driver also gets to select the starting point like over here it will be the college and then he can add the stops accordingly ,The busses must have unique ids