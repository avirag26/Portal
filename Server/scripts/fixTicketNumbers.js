const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const Ticket = require('../models/Ticket');

async function fixTicketNumbers() {
  try {
    console.log('🔧 Fixing ticket numbers...');

    // Drop the unique index on ticketNumber
    try {
      await Ticket.collection.dropIndex('ticketNumber_1');
      console.log('✓ Dropped old ticketNumber index');
    } catch (err) {
      console.log('ℹ No index to drop (this is OK)');
    }

    // Get all tickets without ticket numbers
    const ticketsWithoutNumbers = await Ticket.find({ 
      $or: [
        { ticketNumber: null },
        { ticketNumber: { $exists: false } }
      ]
    }).sort({ createdAt: 1 });

    console.log(`Found ${ticketsWithoutNumbers.length} tickets without numbers`);

    // Assign ticket numbers starting from 1000
    let nextNumber = 1000;
    
    for (const ticket of ticketsWithoutNumbers) {
      ticket.ticketNumber = nextNumber;
      await ticket.save({ validateBeforeSave: false });
      console.log(`✓ Assigned ticket #${nextNumber} to "${ticket.title}"`);
      nextNumber++;
    }

    // Create unique index (sparse to allow null during creation)
    await Ticket.collection.createIndex(
      { ticketNumber: 1 }, 
      { unique: true, sparse: true }
    );
    console.log('✓ Created new unique index');

    console.log('✅ All done! Ticket numbers fixed.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

fixTicketNumbers();
