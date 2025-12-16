import dotenv from 'dotenv';
import connectDB from './config/db.js';
import User from './models/User.js';
import Venue from './models/Venue.js';
import Booking from './models/Booking.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany();
    await Venue.deleteMany();
    await Booking.deleteMany();

    console.log('Data cleared!');

    // Create users
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@royalevents.com',
      password: 'admin123',
      role: 'admin',
      phone: '+1234567890'
    });

    const user = await User.create({
      name: 'John Doe',
      email: 'user@example.com',
      password: 'user123',
      role: 'user',
      phone: '+1234567891'
    });

    const manager = await User.create({
      name: 'Venue Manager',
      email: 'manager@venue.com',
      password: 'manager123',
      role: 'eventManager',
      phone: '+1234567892',
      businessName: 'Elite Venues'
    });

    console.log('Users created!');

    // Create sample venues
    const venue1 = await Venue.create({
      name: 'Grand Ballroom',
      description: 'Elegant ballroom perfect for weddings and corporate events',
      location: 'New York, NY',
      capacity: 500,
      price: 5000,
      amenities: ['WiFi', 'Parking', 'Catering', 'Audio/Visual', 'Dance Floor'],
      images: ['https://images.unsplash.com/photo-1519167758481-83f29da8c2b0'],
      rating: 4.8,
      manager: manager._id,
      status: 'approved'
    });

    const venue2 = await Venue.create({
      name: 'Garden Paradise',
      description: 'Beautiful outdoor venue with lush gardens',
      location: 'Los Angeles, CA',
      capacity: 300,
      price: 3500,
      amenities: ['Parking', 'Catering', 'Garden', 'Gazebo'],
      images: ['https://images.unsplash.com/photo-1464366400600-7168b8af9bc3'],
      rating: 4.5,
      manager: manager._id,
      status: 'approved'
    });

    console.log('Venues created!');

    console.log('Seed data inserted successfully!');
    console.log('\nLogin Credentials:');
    console.log('Admin: admin@royalevents.com / admin123');
    console.log('User: user@example.com / user123');
    console.log('Manager: manager@venue.com / manager123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
