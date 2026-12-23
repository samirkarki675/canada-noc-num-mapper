import os
import fitz  # PyMuPDF
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from dotenv import load_dotenv

from app.database import get_db_connection
from app.schemas import AnalysisResponse, NocMatchReport

load_dotenv(override=True)

app = FastAPI(title="Canadian NOC & Credential Alignment API", version="1.0.0")

# Allow Next.js frontend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Tighten to your Vercel domain after deployment
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

def extract_text_from_pdf(file_bytes: bytes) -> str:
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    text = "\n".join(page.get_text("text") for page in doc)
    return text.strip()

def get_query_embedding(text: str) -> list[float]:
    response = client.models.embed_content(
        model="gemini-embedding-001",
        contents=text[:8000],
        config=types.EmbedContentConfig(output_dimensionality=768),
    )
    return response.embeddings[0].values

def search_top_nocs(embedding: list[float], limit: int = 3) -> list[dict]:
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT 
            noc_code, teer_level, title, description, 
            main_duties, employment_requirements, alberta_licensing_notes,
            1 - (embedding <=> %s::vector) AS similarity
        FROM noc_occupations
        WHERE embedding IS NOT NULL
        ORDER BY embedding <=> %s::vector
        LIMIT %s;
        """,
        (embedding, embedding, limit),
    )
    rows = cur.fetchall()
    cur.close()
    conn.close()

    results = []
    for r in rows:
        results.append({
            "noc_code": r[0],
            "teer_level": r[1],
            "title": r[2],
            "description": r[3],
            "main_duties": r[4],
            "employment_requirements": r[5],
            "alberta_licensing_notes": r[6],
            "similarity": round(float(r[7]) * 100, 1),
        })
    return results

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "Canada NOC Mapper API"}

@app.post("/api/analyze", response_model=AnalysisResponse)
async def analyze_resume(
    file: UploadFile = File(None),
    resume_text: str = Form(None),
    target_province: str = Form("Alberta"),
):
    if file:
        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Only PDF files are supported.")
        file_bytes = await file.read()
        extracted_text = extract_text_from_pdf(file_bytes)
    elif resume_text:
        extracted_text = resume_text.strip()
    else:
        raise HTTPException(status_code=400, detail="Please upload a PDF file or provide resume_text.")

    if len(extracted_text) < 50:
        raise HTTPException(status_code=400, detail="Resume content is too short to analyze.")

    # 1. Embed resume and retrieve top 3 NOC matches from pgvector
    query_vec = get_query_embedding(extracted_text)
    candidates = search_top_nocs(query_vec, limit=3)

    if not candidates:
        raise HTTPException(status_code=404, detail="No NOC records found in database.")

    # 2. Ask Gemini to perform structured duty-by-duty gap analysis
    prompt = f"""
    You are an expert Canadian immigration and career credential advisor specializing in {target_province}.
    Analyze the candidate's resume below against the top 3 matching official Canadian NOC 2021 occupations retrieved from our database.

    CANDIDATE RESUME:
    {extracted_text[:6000]}

    RETRIEVED OFFICIAL NOC CANDIDATES:
    {candidates}

    Instructions:
    - Evaluate all 3 NOC candidates accurately.
    - Note that TEER 0, 1, 2, and 3 qualify for Federal Express Entry (FSW/CEC).
    - Highlight provincial regulatory requirements specifically for {target_province} (e.g., APEGA, CRNA, CPA Alberta, AAIP).
    - Compare the candidate's actual experience against the official NOC 'main_duties' and suggest concrete Canadian-style resume bullet rewrites.
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=AnalysisResponse,
            temperature=0.2,
        ),
    )

    return AnalysisResponse.model_validate_json(response.text)
