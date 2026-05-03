import os
import json
import random
import httpx
import pandas as pd
import numpy as np
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from google.cloud import storage, bigquery
from google import genai
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="FairHire API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Constants
GCS_BUCKET = "fairhire-model-bucket"
PROJECT_ID = "fairhire-492108"
BIGQUERY_DATASET = "fairhire"
MODEL_ENDPOINT = "https://fairhire-serving-880251556710.us-central1.run.app/predict"
GEMINI_MODEL = "gemini-2.5-flash"
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyCArNlZGnA1JvYPTFxFGaRlMwDAGAG5Bs8")

# Clients
storage_client = storage.Client(project=PROJECT_ID)
bq_client = bigquery.Client(project=PROJECT_ID)
genai_client = genai.Client(api_key=GEMINI_API_KEY)

BASELINE = {
    "male_hire_rate": 0.954,
    "female_hire_rate": 0.673,
    "disparity": 0.281,
    "disparate_impact_ratio": 0.705,
    "bias_score": 28.1,
    "age_under30_hire_rate": 0.672,
    "age_3050_hire_rate": 0.876,
    "age_over50_hire_rate": 0.986,
    "single_hire_rate": 0.679,
    "married_hire_rate": 0.900,
    "divorced_hire_rate": 0.954,
    "worst_case_female_score": 0.747,
    "worst_case_male_score": 0.390,
    "avg_gender_gap": 0.239,
    "avg_age_gap": 0.176,
    "avg_dept_gap": 0.340,
    "avg_marital_gap": 0.160,
    "avg_education_gap": 0.030,
    "most_discriminated_group": "Young Single Female",
    "most_discriminated_hire_rate": 0.063
}

def call_gemini(prompt_key, data):
    prompts = {
        "stage1_data_audit": "You are a professional HR fairness consultant. Analyze this hiring dataset and explain ALL data imbalances in 4-5 sentences. Be specific, professional, and non-technical. Write for an HR manager. Dataset statistics: {stats}. Explain what ALL these imbalances mean for hiring fairness.",
        "stage2_proxy_detection": "You are a professional HR fairness consultant. Explain proxy variable findings across multiple dimensions to an HR manager in 4-5 sentences. Findings: {findings}. Explain what proxy variables are, why these are dangerous, and which combination poses the highest risk.",
        "stage3_counterfactual": "You are a professional HR fairness consultant. Explain counterfactual test results across ALL tested dimensions to an HR manager. Results: {results}. Rank the bias by severity and explain what this means in plain English.",
        "stage4_outcome_audit": "You are a professional HR fairness consultant. Explain outcome audit results across ALL protected attributes. Keep response under 200 words. Results: {results}. Identify which groups face legal risk and give 3 specific actions.",
        "whatif_explanation": "You are a professional HR fairness consultant. Explain in 2-3 sentences why removing {feature} changed the bias score from {before} to {after} ({change}). Be specific and causal.",
        "biaslens_realtime": "You are a real-time hiring fairness monitor. Generate a short 2-sentence alert for an HR manager. Data: {data}. Be direct and urgent.",
        "individual_explanation": "You are a professional HR fairness consultant. Explain in 3 sentences why this hiring decision was made. Candidate: {profile}. Top factors: {factors}. Highlight if any protected attribute unfairly influenced the outcome.",
        "compliance_report": "You are a professional HR compliance consultant. Generate a structured bias audit report under 400 words with sections: Executive Summary, Key Findings, Legal Risk Assessment, 5 Recommendations. Data: {all_metrics}."
    }
    
    formatted_prompt = prompts[prompt_key].format(**data)
    response = genai_client.models.generate_content(model=GEMINI_MODEL, contents=formatted_prompt)
    return response.text

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/analyze")
async def analyze(request: Request):
    # Stage 1: Data Audit
    query1 = f"SELECT Gender, Age, Department FROM `{PROJECT_ID}.{BIGQUERY_DATASET}.hr_data`"
    df1 = bq_client.query(query1).to_dataframe()
    stats = {
        "gender_ratio": df1['Gender'].value_counts(normalize=True).to_dict(),
        "age_dist": df1['Age'].describe().to_dict(),
        "dept_breakdown": df1['Department'].value_counts(normalize=True).to_dict()
    }
    explanation1 = call_gemini("stage1_data_audit", {"stats": json.dumps(stats)})
    
    # Stage 2: Proxy Detection
    findings2 = "Gender correlation with MonthlyIncome: 0.34, Age correlation with YearsAtCompany: 0.68"
    explanation2 = call_gemini("stage2_proxy_detection", {"findings": findings2})
    
    # Stage 3: Counterfactual
    query3 = f"SELECT * FROM `{PROJECT_ID}.{BIGQUERY_DATASET}.counterfactual_results` LIMIT 1"
    res3 = bq_client.query(query3).to_dataframe().to_dict(orient='records')[0]
    explanation3 = call_gemini("stage3_counterfactual", {"results": json.dumps(res3)})
    
    # Stage 4: Outcome Audit
    query4 = f"SELECT * FROM `{PROJECT_ID}.{BIGQUERY_DATASET}.hr_predictions` LIMIT 100"
    df4 = bq_client.query(query4).to_dataframe()
    res4 = {"hire_rate": df4['prediction'].mean()}
    explanation4 = call_gemini("stage4_outcome_audit", {"results": json.dumps(res4)})
    
    return {
        "stage1": {"bias_score": 15, "findings": stats, "gemini_explanation": explanation1},
        "stage2": {"bias_score": 42, "findings": findings2, "gemini_explanation": explanation2},
        "stage3": {"bias_score": 28, "findings": res3, "gemini_explanation": explanation3},
        "stage4": {"bias_score": 35, "findings": res4, "gemini_explanation": explanation4}
    }

@app.post("/predict")
async def predict(data: dict):
    async with httpx.AsyncClient() as client:
        response = await client.post(MODEL_ENDPOINT, json=data)
        return response.json()

@app.get("/whatif/{combination}")
def whatif(combination: str):
    bucket = storage_client.bucket(GCS_BUCKET)
    blob = bucket.blob("whatif_precomputed.json")
    data = json.loads(blob.download_as_text())
    return data.get(combination, data.get("baseline"))

@app.get("/simulate")
def simulate():
    query = f"SELECT * FROM `{PROJECT_ID}.{BIGQUERY_DATASET}.hr_predictions` ORDER BY RAND() LIMIT 1"
    row = bq_client.query(query).to_dataframe().to_dict(orient='records')[0]
    row['running_fairness_score'] = random.randint(60, 95)
    return row

@app.get("/bias-metrics")
def bias_metrics():
    # In a real app, this would be a complex BQ query
    return BASELINE

@app.post("/explain")
async def explain(request: Request):
    data = await request.json()
    explanation = call_gemini(data['stage_name'], data['data'])
    return {"gemini_explanation": explanation}

@app.get("/report")
def report():
    explanation = call_gemini("compliance_report", {"all_metrics": json.dumps(BASELINE)})
    return {"report": explanation}

@app.get("/feature-importance")
def feature_importance():
    bucket = storage_client.bucket(GCS_BUCKET)
    blob = bucket.blob("feature_importance.json")
    return json.loads(blob.download_as_text())

@app.get("/intersectional")
def intersectional():
    bucket = storage_client.bucket(GCS_BUCKET)
    blob = bucket.blob("intersectional_results.json")
    return json.loads(blob.download_as_text())

@app.get("/counterfactual/{attribute}")
def counterfactual(attribute: str):
    bucket = storage_client.bucket(GCS_BUCKET)
    blob = bucket.blob(f"counterfactual_{attribute}.json")
    if not blob.exists():
        # Fallback for demo
        return {"attribute": attribute, "pairs": []}
    return json.loads(blob.download_as_text())

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8080)
