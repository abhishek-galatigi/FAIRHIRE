# FairHire — AI Hiring Bias Auditor

## What is FairHire?
FairHire is a web-based platform that audits AI hiring systems for hidden bias across gender, age, department, marital status and education. It doesn't just tell you bias exists — it tells you WHERE it came from, WHO it affects most, and WHAT to do about it.

## Live Demo
- **Frontend:** https://fairhire-492108.web.app
- **Backend API:** https://fairhire-backend-880251556710.us-central1.run.app
- **ML Model:** https://fairhire-serving-880251556710.us-central1.run.app

## Architecture
- **Frontend:** React + Vite + Tailwind CSS hosted on Firebase Hosting
- **Backend:** FastAPI on Google Cloud Run
- **ML Model:** Logistic Regression deployed on Cloud Run (fairhire-serving)
- **Database:** BigQuery (7 tables) + Cloud Storage (11 analysis files)
- **AI:** Gemini 2.5 Flash for bias explanations

## Key Features
1. **BiasChain** — 4-stage pipeline audit (Data → Proxy → Counterfactual → Outcome)
2. **BiasLens** — Real-time bias monitoring simulation
3. **What-If Simulator** — Toggle features and see bias change instantly
4. **Intersectional Analysis** — Bias across combined dimensions
5. **Feature Importance** — What drives hiring decisions
6. **Individual Candidate Explorer** — Why was this person rejected
7. **Compliance Report** — Auto-generated legal-ready report

## Key Findings (Demo Data)
- Gender disparity: **33.4%** (Male 95.4% vs Female 67.3% hire rate)
- Disparate impact ratio: **0.705** — FAILS the 4/5ths legal rule
- Most discriminated group: **Young Single Females** — only 6.3% hire rate
- Top bias driver: **Gender** (coefficient -0.764)
- Department bias gap: **0.340** (highest of all attributes)
- Average counterfactual gender gap: **23.9%**
- Killer example: Female score 0.747 Rejected → flip to Male → 0.390 Hired

## Dataset
IBM HR Analytics (1,470 records) from Kaggle

## Model
Logistic Regression trained with intentionally amplified gender bias for demonstration purposes. This is the "test dummy" that FairHire audits — not a production hiring tool.

## GCP Resources
- **Project:** fairhire-492108
- **Region:** us-central1
- **Model endpoint:** https://fairhire-serving-880251556710.us-central1.run.app
- **GCS bucket:** fairhire-model-bucket
- **BigQuery dataset:** fairhire (7 tables)

## Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | React, Vite, Tailwind CSS |
| Backend | FastAPI, Python |
| ML Model | Scikit-learn, Logistic Regression |
| AI Explanations | Google Gemini 2.5 Flash |
| Hosting | Firebase Hosting |
| Backend Hosting | Google Cloud Run |
| Database | Google BigQuery |
| Storage | Google Cloud Storage |
| Containerization | Docker |

## Setup Instructions

### Backend
```bash
cd backend
pip install -r requirements.txt
gcloud auth application-default login
uvicorn main:app --host 0.0.0.0 --port 8080
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## vs Competitors
| Feature | FairHire | IBM AI Fairness 360 | Google What-If Tool |
|---------|----------|--------------------|--------------------|
| Real-time monitoring | ✅ | ❌ | ❌ |
| Intersectional analysis | ✅ | Partial | ❌ |
| Legal compliance report | ✅ | ❌ | ❌ |
| Natural language explanations | ✅ | ❌ | ❌ |
| What-If simulator | ✅ | ❌ | ✅ |
| No-code interface | ✅ | ❌ | Partial |

## Impact & Next Steps
- Integrate with real ATS (Workday, Greenhouse)
- Support for more model types (XGBoost, Neural Networks)
- Real-time monitoring dashboard for HR teams
- Exportable audit trails for legal compliance

## Team
- **Adarsh Deshpande** — adarshdeshpande3@gmail.com

## License
MIT