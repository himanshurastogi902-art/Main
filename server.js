const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const XLSX = require('xlsx');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const excelFilePath = path.join(__dirname, 'form-data.xlsx');
const sheetName = 'FormData';

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Read data from Excel
function readData() {
  if (fs.existsSync(excelFilePath)) {
    const workbook = XLSX.readFile(excelFilePath);
    const worksheet = workbook.Sheets[sheetName];
    return XLSX.utils.sheet_to_json(worksheet || {});
  }
  return [];
}

// Write data to Excel
function writeData(data) {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, excelFilePath);
}

// POST /submit
app.post('/submit', (req, res) => {
  try {
    const entry = req.body;
    if (!entry.id) entry.id = uuidv4();
    const data = readData();
    const index = data.findIndex(i => i.id === entry.id);

    if (index >= 0) data[index] = entry;
    else {
      entry.createdAt = new Date().toISOString();
      data.push(entry);
    }

    writeData(data);
    res.json({ message: 'Data saved successfully', id: entry.id });
  } catch (err) {
    res.status(500).json({ message: 'Error saving data', error: err.message });
  }
});

// PUT /update-entry
app.put('/update-entry', (req, res) => {
  try {
    const { id, ...updates } = req.body;
    if (!id) return res.status(400).json({ message: 'Missing ID' });

    const data = readData();
    const index = data.findIndex(i => i.id === id);
    if (index === -1) return res.status(404).json({ message: 'Not found' });

    Object.assign(data[index], updates);
    writeData(data);

    res.json({ message: 'Updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating entry', error: err.message });
  }
});

// GET /entries
app.get('/entries', (req, res) => {
  try {
    res.json(readData());
  } catch (err) {
    res.status(500).json({ message: 'Error reading data' });
  }
});

// DELETE /delete/:id
app.delete('/delete/:id', (req, res) => {
  try {
    const id = req.params.id;
    const data = readData();
    const newData = data.filter(i => i.id !== id);

    if (data.length === newData.length)
      return res.status(404).json({ message: 'Entry not found' });

    writeData(newData);
    res.json({ message: 'Entry deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting entry', error: err.message });
  }
});

// DELETE /delete-all
app.delete('/delete-all', (req, res) => {
  try {
    writeData([]);
    res.json({ message: 'All entries deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting all', error: err.message });
  }
});

// GET /export-excel
app.get('/export-excel', (req, res) => {
  if (fs.existsSync(excelFilePath)) res.download(excelFilePath, 'form-data.xlsx');
  else res.status(404).send('No data available.');
});

// Serve form
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'form.html'));
});

app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
