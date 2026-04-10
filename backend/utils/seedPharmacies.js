/**
 * Seed pharmacies with realistic Indian data
 * Run: node utils/seedPharmacies.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: '../.env' });

const connectDB = require('../config/db');

const pharmacyData = [
  {
    name: 'Apollo Pharmacy',
    ownerName: 'Rajesh Kumar',
    phone: '+91-9876543210',
    email: 'apollo.jnagar@apollopharmacy.in',
    address: 'Shop 12, Jayanagar 4th Block, Bengaluru',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560041',
    location: { type: 'Point', coordinates: [77.5946, 12.9716] },
    rating: 4.5,
    isOnline: true,
    isPhysical: true,
    deliveryAvailable: true,
    operatingHours: {
      monday: { open: '08:00', close: '22:00' },
      tuesday: { open: '08:00', close: '22:00' },
      wednesday: { open: '08:00', close: '22:00' },
      thursday: { open: '08:00', close: '22:00' },
      friday: { open: '08:00', close: '22:00' },
      saturday: { open: '09:00', close: '21:00' },
      sunday: { open: '10:00', close: '20:00', isClosed: false },
    },
    medicines: [
      { name: 'Paracetamol 500mg', genericName: 'Paracetamol', brand: 'Crocin', price: 22, stock: 150, unit: 'strip' },
      { name: 'Amoxicillin 500mg', genericName: 'Amoxicillin', brand: 'Mox', price: 89, stock: 60, unit: 'strip', requiresPrescription: true },
      { name: 'Azithromycin 500mg', genericName: 'Azithromycin', brand: 'Azee', price: 120, stock: 40, unit: 'strip', requiresPrescription: true },
      { name: 'Cetirizine 10mg', genericName: 'Cetirizine', brand: 'Cetzine', price: 35, stock: 90, unit: 'strip' },
      { name: 'Pantoprazole 40mg', genericName: 'Pantoprazole', brand: 'Pan 40', price: 55, stock: 80, unit: 'strip', requiresPrescription: true },
      { name: 'Metformin 500mg', genericName: 'Metformin', brand: 'Glycomet', price: 45, stock: 100, unit: 'strip', requiresPrescription: true },
      { name: 'Vitamin C 500mg', genericName: 'Ascorbic Acid', brand: 'Limcee', price: 28, stock: 200, unit: 'strip' },
      { name: 'Ibuprofen 400mg', genericName: 'Ibuprofen', brand: 'Brufen', price: 30, stock: 120, unit: 'strip' },
    ],
  },
  {
    name: 'MedPlus Pharmacy',
    ownerName: 'Suresh Patel',
    phone: '+91-9898765432',
    email: 'medplus.koramangala@medplusmart.com',
    address: 'Ground Floor, Koramangala 5th Block',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560095',
    location: { type: 'Point', coordinates: [77.6195, 12.9352] },
    rating: 4.3,
    isOnline: false,
    isPhysical: true,
    deliveryAvailable: false,
    operatingHours: {
      monday: { open: '09:00', close: '21:00' },
      tuesday: { open: '09:00', close: '21:00' },
      wednesday: { open: '09:00', close: '21:00' },
      thursday: { open: '09:00', close: '21:00' },
      friday: { open: '09:00', close: '21:00' },
      saturday: { open: '09:00', close: '20:00' },
      sunday: { isClosed: true },
    },
    medicines: [
      { name: 'Paracetamol 500mg', genericName: 'Paracetamol', brand: 'Dolo 650', price: 18, stock: 200, unit: 'strip' },
      { name: 'Cetrizine 10mg', genericName: 'Cetirizine', brand: 'Alerid', price: 28, stock: 75, unit: 'strip' },
      { name: 'Omeprazole 20mg', genericName: 'Omeprazole', brand: 'Omez', price: 40, stock: 60, unit: 'strip', requiresPrescription: true },
      { name: 'Amoxicillin 500mg', genericName: 'Amoxicillin', brand: 'Novamox', price: 75, stock: 50, unit: 'strip', requiresPrescription: true },
      { name: 'Metronidazole 400mg', genericName: 'Metronidazole', brand: 'Flagyl', price: 42, stock: 80, unit: 'strip', requiresPrescription: true },
      { name: 'Atorvastatin 10mg', genericName: 'Atorvastatin', brand: 'Lipitor', price: 95, stock: 45, unit: 'strip', requiresPrescription: true },
    ],
  },
  {
    name: 'Wellness Forever Pharmacy',
    ownerName: 'Anita Sharma',
    phone: '+91-9765432109',
    email: 'wellness.indiranagar@gmail.com',
    address: '100 Feet Road, Indiranagar, Bengaluru',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    location: { type: 'Point', coordinates: [77.6412, 12.9784] },
    rating: 4.6,
    isOnline: false,
    isPhysical: true,
    deliveryAvailable: true,
    operatingHours: {
      monday: { open: '07:30', close: '23:00' },
      tuesday: { open: '07:30', close: '23:00' },
      wednesday: { open: '07:30', close: '23:00' },
      thursday: { open: '07:30', close: '23:00' },
      friday: { open: '07:30', close: '23:00' },
      saturday: { open: '08:00', close: '22:00' },
      sunday: { open: '09:00', close: '21:00', isClosed: false },
    },
    medicines: [
      { name: 'Paracetamol 650mg', genericName: 'Paracetamol', brand: 'Dolo 650', price: 30, stock: 250, unit: 'strip' },
      { name: 'Azithromycin 500mg', genericName: 'Azithromycin', brand: 'Zithromax', price: 140, stock: 30, unit: 'strip', requiresPrescription: true },
      { name: 'Levocetirizine 5mg', genericName: 'Levocetirizine', brand: 'Levocet', price: 55, stock: 100, unit: 'strip' },
      { name: 'Ranitidine 150mg', genericName: 'Ranitidine', brand: 'Rantac', price: 35, stock: 70, unit: 'strip', requiresPrescription: true },
      { name: 'Vitamin D3 60000IU', genericName: 'Cholecalciferol', brand: 'D-Rise', price: 180, stock: 55, unit: 'bottle' },
      { name: 'Metformin 1000mg', genericName: 'Metformin', brand: 'Glucophage', price: 85, stock: 65, unit: 'strip', requiresPrescription: true },
      { name: 'Ibuprofen 400mg', genericName: 'Ibuprofen', brand: 'Combiflam', price: 25, stock: 130, unit: 'strip' },
      { name: 'Montelukast 10mg', genericName: 'Montelukast', brand: 'Montair', price: 145, stock: 40, unit: 'strip', requiresPrescription: true },
    ],
  },
  {
    name: 'Netmeds Online Store',
    ownerName: 'Digital Health Pvt Ltd',
    phone: '+91-1800-103-0304',
    email: 'support@netmeds.com',
    address: 'Online Store (Pan India Delivery)',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    location: { type: 'Point', coordinates: [72.8777, 19.0760] },
    rating: 4.4,
    isOnline: true,
    isPhysical: false,
    deliveryAvailable: true,
    operatingHours: {
      monday: { open: '00:00', close: '23:59' },
      tuesday: { open: '00:00', close: '23:59' },
      wednesday: { open: '00:00', close: '23:59' },
      thursday: { open: '00:00', close: '23:59' },
      friday: { open: '00:00', close: '23:59' },
      saturday: { open: '00:00', close: '23:59' },
      sunday: { open: '00:00', close: '23:59', isClosed: false },
    },
    medicines: [
      { name: 'Paracetamol 500mg', genericName: 'Paracetamol', brand: 'Crocin', price: 15, stock: 9999, unit: 'strip' },
      { name: 'Amoxicillin 500mg', genericName: 'Amoxicillin', brand: 'Mox', price: 65, stock: 999, unit: 'strip', requiresPrescription: true },
      { name: 'Azithromycin 500mg', genericName: 'Azithromycin', brand: 'Azee 500', price: 100, stock: 500, unit: 'strip', requiresPrescription: true },
      { name: 'Cetirizine 10mg', genericName: 'Cetirizine', brand: 'Cetzine', price: 22, stock: 2000, unit: 'strip' },
      { name: 'Ibuprofen 400mg', genericName: 'Ibuprofen', brand: 'Brufen', price: 20, stock: 3000, unit: 'strip' },
      { name: 'Omeprazole 20mg', genericName: 'Omeprazole', brand: 'Omez', price: 32, stock: 2500, unit: 'strip', requiresPrescription: true },
      { name: 'Vitamin C 500mg', genericName: 'Ascorbic Acid', brand: 'Limcee', price: 20, stock: 4000, unit: 'strip' },
      { name: 'Metformin 500mg', genericName: 'Metformin', brand: 'Glycomet', price: 38, stock: 1500, unit: 'strip', requiresPrescription: true },
      { name: 'Metronidazole 400mg', genericName: 'Metronidazole', brand: 'Flagyl', price: 30, stock: 1800, unit: 'strip', requiresPrescription: true },
      { name: 'Atorvastatin 10mg', genericName: 'Atorvastatin', brand: 'Atorva', price: 75, stock: 1200, unit: 'strip', requiresPrescription: true },
    ],
  },
  {
    name: '1mg Online Pharmacy',
    ownerName: 'Tata 1mg Technologies',
    phone: '+91-1800-833-1111',
    email: 'support@1mg.com',
    address: 'Online Store (Pan India Delivery)',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110001',
    location: { type: 'Point', coordinates: [77.2090, 28.6139] },
    rating: 4.6,
    isOnline: true,
    isPhysical: false,
    deliveryAvailable: true,
    operatingHours: {
      monday: { open: '00:00', close: '23:59' },
      tuesday: { open: '00:00', close: '23:59' },
      wednesday: { open: '00:00', close: '23:59' },
      thursday: { open: '00:00', close: '23:59' },
      friday: { open: '00:00', close: '23:59' },
      saturday: { open: '00:00', close: '23:59' },
      sunday: { open: '00:00', close: '23:59', isClosed: false },
    },
    medicines: [
      { name: 'Paracetamol 500mg', genericName: 'Paracetamol', brand: 'Crocin', price: 17, stock: 9999, unit: 'strip' },
      { name: 'Amoxicillin 500mg', genericName: 'Amoxicillin', brand: 'Amoxil', price: 68, stock: 800, unit: 'strip', requiresPrescription: true },
      { name: 'Levocetirizine 5mg', genericName: 'Levocetirizine', brand: 'L-Montus', price: 48, stock: 1500, unit: 'strip' },
      { name: 'Pantoprazole 40mg', genericName: 'Pantoprazole', brand: 'Pantop', price: 42, stock: 2000, unit: 'strip', requiresPrescription: true },
      { name: 'Vitamin D3 60000IU', genericName: 'Cholecalciferol', brand: 'D-Rise', price: 155, stock: 500, unit: 'bottle' },
      { name: 'Montelukast 10mg', genericName: 'Montelukast', brand: 'Singulair', price: 130, stock: 600, unit: 'strip', requiresPrescription: true },
      { name: 'Ibuprofen 400mg', genericName: 'Ibuprofen', brand: 'Brufen', price: 22, stock: 3000, unit: 'strip' },
      { name: 'Metformin 500mg', genericName: 'Metformin', brand: 'Glycomet', price: 40, stock: 1800, unit: 'strip', requiresPrescription: true },
    ],
  },
];

const seed = async () => {
  try {
    await connectDB();
    const Pharmacy = require('../models/Pharmacy');
    await Pharmacy.deleteMany({});
    const result = await Pharmacy.insertMany(pharmacyData);
    console.log(`✅ Seeded ${result.length} pharmacies successfully`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
  }
};

seed();
