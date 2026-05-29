from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
from pypdf import PdfReader
import io
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# 🔑 Groq client
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

document_text = ""

@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    global document_text

    content = await file.read()

    # convert PDF → readable text
    pdf = PdfReader(io.BytesIO(content))

    text = ""

    for page in pdf.pages:
        text += page.extract_text() or ""

    document_text = text

    return {
        "message": "PDF processed successfully",
        "length": len(document_text)
    }

@app.post("/chat")
async def chat(payload: dict):

    question = payload.get("question", "")

    if not document_text:
        return {"answer": "Upload a document first"}

    messages = [
        {
            "role": "system",
            "content": "You are a strict document chatbot. Answer ONLY from given document. If not found say 'Not found in document'."
        },
        {
            "role": "user",
            "content": f"""
DOCUMENT:
{document_text}

QUESTION:
{question}
"""
        }
    ]

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=messages
    )

    return {
        "answer": response.choices[0].message.content
    }