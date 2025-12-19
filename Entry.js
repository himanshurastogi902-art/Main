const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema({
  rupees: Number,
  name: String,
  sonName: String,
  caste: String,
  address: String,
  area: String,
  mobile: String,
  item: String,
  weight: Number,
  date: Date,
  interest: Number,
  shopName: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Entry', entrySchema);
