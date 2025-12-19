const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const Entry = require('./models/Entry');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Connect to MongoDB (local or MongoDB Atlas)
mongoose.connect('mongodb://127.0.0.1:27017/jewelryDB', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Routes
app.post('/submit', async (req, res) => {
  try {
    const entry = new Entry(req.body);
    await entry.save();
    res.json({ message: 'Form data saved successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error saving data', error: err });
  }
});

// Serve the form
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'form.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
const XLSX = require('xlsx');
const fs = require('fs');

app.get('/export-excel', async (req, res) => {
    try {
        const entries = await Entry.find().lean();

        const worksheet = XLSX.utils.json_to_sheet(entries);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "FormData");

        const exportFileName = 'form-data-export.xlsx';
        XLSX.writeFile(workbook, exportFileName);

        res.download(exportFileName, (err) => {
            if (err) console.log(err);
            fs.unlinkSync(exportFileName); // delete file after download
        });
    } catch (err) {
        res.status(500).send("Error exporting Excel file.");
    }
});