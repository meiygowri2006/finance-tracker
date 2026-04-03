# 📊 Finance Tracker Dashboard

A full-stack web application designed to automatically parse bank statement PDFs and SMS XML backups, categorizing transactions to provide a clean, visual monthly financial report. Built with a modern "Google Material" floating-card design.

## ✨ Features

- **Automated Data Extraction:** Reads complex bank statement PDFs and Android SMS XML backups to extract credits and debits.
- **Smart Parsing:** Uses coordinate-based PDF extraction and keyword-based XML filtering for high accuracy.
- **Visual Analytics:** Interactive bar charts comparing monthly spending versus income.
- **Export to PDF:** One-click download of your visual financial report dashboard.
- **Privacy First:** Files are processed entirely in memory or temporarily on the local server and deleted immediately after analysis.

## 🛠️ Tech Stack

**Frontend:**
- React (Vite)
- Tailwind CSS (Styling)
- Recharts (Data Visualization)
- Axios (API Communication)
- html2canvas & jsPDF (Report Exporting)

**Backend:**
- Python 3
- FastAPI & Uvicorn (Server)
- PyMuPDF / `fitz` (PDF Parsing)
- Pandas (Data manipulation & monthly grouping)
- `xml.etree.ElementTree` (SMS Parsing)

---

## 🚀 How to Run Locally

### Prerequisites
You will need to have [Python](https://www.python.org/) and [Node.js](https://nodejs.org/) installed on your machine.

### 1. Clone the Repository
```bash
git clone [https://github.com/YOUR_USERNAME/finance-tracker.git](https://github.com/YOUR_USERNAME/finance-tracker.git)
cd finance-tracker

2. Backend Setup (Terminal 1)
Open a terminal and navigate to the backend folder:

PowerShell
cd backend

# Create and activate a virtual environment
python -m venv venv
.\venv\Scripts\activate  # On Mac/Linux use: source venv/bin/activate

# Install the required Python libraries
pip install fastapi uvicorn python-multipart pandas pymupdf
Start the Python Server:

PowerShell
uvicorn main:app --reload
(The API will run on http://localhost:8000)

3. Frontend Setup (Terminal 2)
Open a second terminal and navigate to the frontend folder:

PowerShell
cd frontend

# Install Node modules
npm install

# Start the React development server
npm run dev
(The UI will run on http://localhost:5173)

📂 Project Structure
Plaintext
finance-tracker/
│
├── backend/                  # Python API & Data Processing
│   ├── main.py               # FastAPI server and endpoints
│   ├── parser.py             # PDF and XML extraction logic
│   └── analyzer.py           # Monthly spending grouping logic
│
└── frontend/                 # React UI
    ├── src/
    │   ├── App.jsx           # Main Dashboard UI and charts
    │   └── index.css         # Tailwind CSS imports
    ├── package.json          
    └── tailwind.config.js    
🔒 Security Note
This application processes sensitive financial data. When running locally, your data never leaves your machine. If deployed to the web, ensure the backend is served over HTTPS and temporary files are strictly managed.


***

**How to update it on GitHub:**
1. Open your `README.md` file in VS Code.
2. Paste the text above (make sure to replace `YOUR_USERNAME` in the clone link with your actual GitHub username!).
3. Save the file.
4. Run these three commands in your terminal to push the update:
   * `git add README.md`
   * `git commit -m "docs: add comprehensive README"`
   * `git push`