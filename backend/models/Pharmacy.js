const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true },
  genericName: { type: String },
  brand: { type: String },
  price: { type: Number, required: true },
  stock: { type: Number, default: 0 },
  unit: { type: String, default: 'strip' }, // strip, bottle, tablet
  requiresPrescription: { type: Boolean, default: false },
});

const pharmacySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    ownerName: { type: String },
    phone: { type: String },
    email: { type: String },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String },
    pincode: { type: String },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    },
    operatingHours: {
      monday: { open: String, close: String, isClosed: { type: Boolean, default: false } },
      tuesday: { open: String, close: String, isClosed: { type: Boolean, default: false } },
      wednesday: { open: String, close: String, isClosed: { type: Boolean, default: false } },
      thursday: { open: String, close: String, isClosed: { type: Boolean, default: false } },
      friday: { open: String, close: String, isClosed: { type: Boolean, default: false } },
      saturday: { open: String, close: String, isClosed: { type: Boolean, default: false } },
      sunday: { open: String, close: String, isClosed: { type: Boolean, default: true } },
    },
    isOnline: { type: Boolean, default: false },   // online store
    isPhysical: { type: Boolean, default: true },  // physical store
    deliveryAvailable: { type: Boolean, default: false },
    rating: { type: Number, default: 4.0, min: 0, max: 5 },
    medicines: [medicineSchema],
    isActive: { type: Boolean, default: true },
    imageUrl: { type: String },
  },
  { timestamps: true }
);

// Geospatial index for location-based queries
pharmacySchema.index({ location: '2dsphere' });
pharmacySchema.index({ city: 'text', name: 'text' });

module.exports = mongoose.model('Pharmacy', pharmacySchema);
