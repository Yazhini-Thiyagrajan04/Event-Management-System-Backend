# API Testing Guide

Test your Event Management System API endpoints using tools like Postman, Thunder Client, or curl.

## Base URL
```
http://localhost:5000/api
```

## Authentication

Most endpoints require a JWT token. After login/register, you'll receive a token. Include it in the Authorization header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 1. Authentication Endpoints

### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "role": "user",
  "phone": "+1234567890"
}
```

### Register Event Manager
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Manager Name",
  "email": "manager@example.com",
  "password": "password123",
  "role": "eventManager",
  "phone": "+1234567890",
  "businessName": "My Venue Business"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@royalevents.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "_id": "...",
  "name": "Admin User",
  "email": "admin@royalevents.com",
  "role": "admin",
  "phone": "+1234567890",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 2. Venue Endpoints

### Get All Approved Venues (Public)
```http
GET /api/venues
```

### Get All Venues (Admin Only)
```http
GET /api/venues/all
Authorization: Bearer ADMIN_TOKEN
```

### Get My Venues (Event Manager)
```http
GET /api/venues/my-venues
Authorization: Bearer MANAGER_TOKEN
```

### Get Venue by ID
```http
GET /api/venues/VENUE_ID
```

### Create Venue (Event Manager)
```http
POST /api/venues
Authorization: Bearer MANAGER_TOKEN
Content-Type: application/json

{
  "name": "Luxury Ballroom",
  "description": "Elegant venue for weddings and corporate events",
  "location": "New York, NY",
  "capacity": 300,
  "price": 4500,
  "amenities": ["WiFi", "Parking", "Catering", "Audio/Visual"],
  "images": ["https://example.com/image1.jpg"]
}
```

### Update Venue (Event Manager/Admin)
```http
PUT /api/venues/VENUE_ID
Authorization: Bearer MANAGER_TOKEN
Content-Type: application/json

{
  "name": "Updated Venue Name",
  "price": 5000
}
```

### Update Venue Status (Admin Only)
```http
PUT /api/venues/VENUE_ID/status
Authorization: Bearer ADMIN_TOKEN
Content-Type: application/json

{
  "status": "approved"
}
```
*Status options: "pending", "approved", "rejected"*

### Delete Venue
```http
DELETE /api/venues/VENUE_ID
Authorization: Bearer MANAGER_TOKEN
```

### Add Review
```http
POST /api/venues/VENUE_ID/reviews
Authorization: Bearer USER_TOKEN
Content-Type: application/json

{
  "rating": 5,
  "comment": "Amazing venue! Highly recommended."
}
```

---

## 3. Booking Endpoints

### Get My Bookings (User)
```http
GET /api/bookings
Authorization: Bearer USER_TOKEN
```

### Get All Bookings (Admin)
```http
GET /api/bookings/all
Authorization: Bearer ADMIN_TOKEN
```

### Get Bookings for My Venues (Event Manager)
```http
GET /api/bookings/manager
Authorization: Bearer MANAGER_TOKEN
```

### Get Booking by ID
```http
GET /api/bookings/BOOKING_ID
Authorization: Bearer YOUR_TOKEN
```

### Create Booking
```http
POST /api/bookings
Authorization: Bearer USER_TOKEN
Content-Type: application/json

{
  "venue": "VENUE_ID",
  "eventName": "Wedding Reception",
  "eventType": "Wedding",
  "eventDate": "2024-12-25",
  "guests": 150,
  "totalPrice": 5000,
  "specialRequests": "Need extra chairs",
  "contactName": "John Doe",
  "contactEmail": "john@example.com",
  "contactPhone": "+1234567890"
}
```

### Update Booking Status (Event Manager/Admin)
```http
PUT /api/bookings/BOOKING_ID/status
Authorization: Bearer MANAGER_TOKEN
Content-Type: application/json

{
  "status": "confirmed"
}
```
*Status options: "pending", "confirmed", "cancelled", "completed"*

### Cancel Booking (User/Admin)
```http
DELETE /api/bookings/BOOKING_ID
Authorization: Bearer USER_TOKEN
```

---

## Testing Workflow

### 1. Setup Test Data
```bash
cd server
npm run seed
```

### 2. Test Authentication Flow

1. **Register a new user**
   - POST to `/api/auth/register`
   - Save the returned token

2. **Login with demo account**
   - POST to `/api/auth/login` with admin credentials
   - Save the admin token

3. **Get profile**
   - GET `/api/auth/profile` with token

### 3. Test Venue Management

1. **Login as Event Manager**
   - Email: `manager@venue.com`
   - Password: `manager123`

2. **Create a venue**
   - POST to `/api/venues` with manager token

3. **Login as Admin**
   - Email: `admin@royalevents.com`
   - Password: `admin123`

4. **Approve the venue**
   - PUT to `/api/venues/VENUE_ID/status` with admin token
   - Set status to "approved"

5. **View approved venues**
   - GET `/api/venues` (no auth needed)

### 4. Test Booking Flow

1. **Login as User**
   - Email: `user@example.com`
   - Password: `user123`

2. **Get available venues**
   - GET `/api/venues`

3. **Create a booking**
   - POST to `/api/bookings` with user token

4. **Login as Event Manager**
   - View bookings for your venues
   - GET `/api/bookings/manager`

5. **Confirm the booking**
   - PUT to `/api/bookings/BOOKING_ID/status`
   - Set status to "confirmed"

---

## Common Response Codes

- `200` - Success
- `201` - Created successfully
- `400` - Bad request (validation error)
- `401` - Unauthorized (no token or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not found
- `500` - Server error

---

## Error Response Format

```json
{
  "message": "Error description here"
}
```

---

## Tips for Testing

1. **Use environment variables** in Postman/Thunder Client to store tokens
2. **Test role-based access** - Try accessing admin endpoints with user token
3. **Test validation** - Send incomplete or invalid data
4. **Test edge cases** - Book same venue on same date twice
5. **Check MongoDB Atlas** - View data in your database after operations

---

## Postman Collection

You can create a Postman collection with these endpoints for easier testing. Import this JSON:

```json
{
  "info": {
    "name": "Event Management API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:5000/api"
    },
    {
      "key": "token",
      "value": ""
    }
  ]
}
```

Then add requests for each endpoint listed above.
