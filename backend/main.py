from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import os
import shutil
import pandas as pd

# Import your custom logic
from parser import parse_pdf, parse_sms
from analyzer import analyze_monthly_spending

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    # 1. Temporarily save the file to disk so your parser can read it
    temp_file_path = f"temp_{file.filename}"
    with open(temp_file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        # 2. Route the file to the correct parser
        raw_df = pd.DataFrame()
        if file.filename.lower().endswith('.pdf'):
            raw_df = parse_pdf(temp_file_path)
        elif file.filename.lower().endswith('.xml'):
            raw_df = parse_sms(temp_file_path)
        elif file.filename.lower().endswith('.csv'):
            raw_df = pd.read_csv(temp_file_path)
        else:
            raise HTTPException(status_code=400, detail="Please upload a PDF, XML, or CSV file.")

        if raw_df.empty:
            return {"message": "No valid data found.", "raw_data": [], "monthly_data": []}

        # 3. Analyze the monthly data using your analyzer
        monthly_df = analyze_monthly_spending(raw_df)

        # 4. Convert DataFrames to JSON for the frontend
        # Fill NaN values with empty strings or 0s so JSON doesn't crash
        raw_df = raw_df.fillna("")
        monthly_df = monthly_df.fillna(0)

        # Ensure Date columns are converted to strings for JSON transfer
        if 'Date' in raw_df.columns:
            raw_df['Date'] = raw_df['Date'].astype(str)

        return {
            "message": "Success",
            "raw_data": raw_df.to_dict(orient="records"),
            "monthly_data": monthly_df.to_dict(orient="records")
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
    finally:
        # 5. ALWAYS delete the temporary file to save space and protect privacy
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)