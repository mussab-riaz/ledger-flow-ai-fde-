# LedgerFlow — AI-Powered Invoice Review System

LedgerFlow is an AI-powered invoice review application that automates the initial processing of PDF invoices. It uses Gemini to extract invoice information, validates financial calculations with deterministic Python logic, stores invoice records in SQLite, and provides a human review workflow through a React dashboard.

> **Project status:** Learning / portfolio prototype. The current version extracts invoice information and checks financial arithmetic. It does not independently verify vendor legitimacy, detect fraud, match purchase orders, or confirm that goods were delivered.

## Features

- Upload PDF invoices through the dashboard or API.
- Extract invoice fields using the Gemini API.
- Validate extracted data structure with Pydantic.
- Check invoice arithmetic using Python's `Decimal`.
- Store invoice details and review decisions in SQLite.
- View invoice records and their statuses in a React dashboard.
- Approve or reject pending invoices with a review note.
- Prevent approval when financial validation has failed.

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend application logic |
| FastAPI | REST API and file-upload endpoints |
| Google Gemini API | Extract structured information from invoice text |
| Pydantic | Validate the structure and types of extracted data |
| pypdf | Extract text from PDF files |
| Decimal | Accurate financial calculations |
| SQLite | Persist invoice records and review decisions |
| React + Vite | Frontend dashboard |
| Lucide React | Dashboard icons |
| Uvicorn | Run the FastAPI application |
| python-dotenv | Load environment variables |

## How It Works

1. A user uploads a PDF invoice through the React dashboard.
2. The frontend sends the PDF to the FastAPI backend.
3. The backend checks the uploaded file and extracts readable text using `pypdf`.
4. The extracted text is sent to Gemini, which identifies fields such as vendor name, invoice number, dates, subtotal, tax, delivery charges, and total.
5. Pydantic validates the structure of the extracted response.
6. Python uses `Decimal` to calculate the expected total and compare it with the extracted total.
7. The invoice details and validation result are saved in SQLite.
8. A reviewer can approve or reject a pending invoice. Approval is restricted when the financial validation has failed.

### Architecture

```text
React + Vite Dashboard
        |
        | HTTP requests / PDF upload
        v
FastAPI Backend
        |
        v
PDF text extraction (pypdf)
        |
        v
Gemini AI extraction
        |
        v
Pydantic structured-data validation
        |
        v
Python financial validation (Decimal)
        |
        v
SQLite database
        |
        v
Human review: approve / reject
```

## Project Structure

The project is organised into separate backend and frontend folders:

```text
invoice-review-system/
├── backend/
│   ├── main.py
│   ├── .env
│   ├── .venv-d/
│   └── invoices.db          # Created by the application
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── ...
├── README.md
└── .gitignore
```

Your actual files may include additional modules or configuration files.

## Requirements

- Python 3.13 (or a compatible Python version)
- Node.js and npm
- A Gemini API key
- Windows PowerShell (commands below are for Windows)

## Setup

### 1. Clone the repository

```powershell
git clone https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPOSITORY_NAME.git
cd invoice-review-system
```

If the repository is already on your computer, open PowerShell in the project folder instead.

### 2. Configure the backend

```powershell
cd backend
py -3.13 -m venv .venv-d
.\.venv-d\Scripts\Activate.ps1
```

Install backend dependencies:

```powershell
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Create a `.env` file inside the `backend` folder:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Keep your real API key private. Never commit `.env` to GitHub.

> If your backend does not yet contain `requirements.txt`, create one from the active virtual environment using `pip freeze > requirements.txt`, then review it before committing.

### 3. Run the backend

From the `backend` folder, with the virtual environment activated:

```powershell
uvicorn main:app --reload
```

The backend should be available at:

- API: http://127.0.0.1:8000
- Interactive API documentation: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/health

Keep this terminal running.

### 4. Configure and run the frontend

Open a **second PowerShell terminal**:

```powershell
cd "D:\FDE-Learning\invoice-review-system\frontend"
npm install
npm install lucide-react
npm run dev
```

Open the Vite URL shown in the terminal. It is normally:

http://localhost:5173

If `lucide-react` is already listed in `package.json`, running `npm install` is sufficient; you do not need to install it again.

## Running the Application

Start both servers in separate terminals:

**Terminal 1 — Backend**

```powershell
cd "D:\FDE-Learning\invoice-review-system\backend"
.\.venv-d\Scripts\Activate.ps1
uvicorn main:app --reload
```

**Terminal 2 — Frontend**

```powershell
cd "D:\FDE-Learning\invoice-review-system\frontend"
npm run dev
```

Then visit http://localhost:5173.


## Testing Scenarios

Use different PDF invoices to test the application:

| Scenario | What to check |
|---|---|
| Correct invoice | Extracted fields and arithmetic validation pass |
| Incorrect total | Calculation discrepancy is detected |
| Missing optional field | Missing information is handled correctly |
| Zero tax | Zero tax is accepted if the invoice's values are consistent |
| Missing required amount | Invoice is flagged or rejected by validation |
| Unreadable or scanned PDF | The current text-extraction limitation is handled clearly |
| Review workflow | Pending invoice can be reviewed and its decision is saved |
| Failed validation | Invoice cannot be approved under the current approval rule |


## Security Notes

- Keep `.env` and API keys out of source control.
- Do not commit real customer invoices or sensitive business records.
- Use fictional/sample invoices in public demonstrations.
- Add authentication, authorization, audit logging, and secure storage before handling real business data.
- Treat AI-extracted values as untrusted until verified against appropriate business rules and source records.

## Future Improvements

Potential improvements include duplicate detection, approved-vendor matching, purchase-order matching, line-item checks, risk-based routing, audit history, automated tests, and accounting-system integrations.

## Author

**Muhammad Mussab Riaz**

Software Engineering Student | AI Engineering & AI FDE Learning Projects

---

*LedgerFlow is an educational portfolio project and is not a substitute for a company's accounting controls or professional financial review.*
