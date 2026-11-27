AURA-DSS — BNPL Credit Risk Analytics & Decision Support System
AURA-DSS is an academic prototype of a credit risk analytics and decision support system for a Buy Now, Pay Later (BNPL) wallet platform. It combines portfolio analysis, credit risk prediction, model explainability, and constrained capital allocation in one dashboard.
Project scope: Academic prototype developed at Van Lang University. It is intended for research and demonstration, not for production credit approval or real-money disbursement.

Table of Contents
- Business Problem
- Solution Overview
- Key Features
- System Architecture
- Data and Processing
- Model Evaluation
- Capital Allocation Optimization
- AI Assistant and Data Controls
- Technology Stack
- Run Locally
- Limitations and Responsible Use
Business Problem
A BNPL platform needs to assess customer repayment risk while allocating a limited funding pool across eligible transactions. A credit score alone does not answer portfolio-level questions such as which transactions should be prioritized under liquidity and risk constraints.

AURA-DSS addresses two connected decision workflows:
1. Individual assessment: estimate a customer's credit risk, assign a risk tier, and provide a preliminary credit-limit recommendation.
2. Portfolio allocation: select and allocate funding across a batch of transactions while considering available capital, expected benefit, and risk constraints.
The system presents analytical evidence and recommendations to support a human decision-maker. It does not replace formal credit approval.
Solution Overview
AURA-DSS connects descriptive analytics, predictive modeling, explainability, and prescriptive optimization:
1. Prepare and consolidate source data through ETL and feature engineering.
2. Store structured customer, application, and simulated BNPL transaction data in SQLite.
3. Route applications to a LightGBM Thick-file or Thin-file model according to available credit-history information.
4. Convert predicted risk into LOW, MEDIUM, and HIGH risk tiers, then apply business rules to produce a preliminary limit recommendation.
5. Use SHAP to explain feature contributions to model predictions.
6. Run a Mixed-Integer Linear Programming (MILP) optimization workflow for batch-level capital allocation.
7. Display portfolio insights, model results, what-if scenarios, optimization outputs, and decision records through a React dashboard.
Key Features
1. Portfolio Overview and Analysis
- Monitor portfolio-level KPIs and risk distribution.
- Explore transaction and portfolio information by dimensions such as time and merchant.
- Support investigation of customers, merchants, and areas that may require attention.
2. Individual Credit Assessment
- Assess individual applications with the Thick-file / Thin-file model-routing workflow.
- Display predicted risk and a LOW / MEDIUM / HIGH risk tier.
- Provide a preliminary credit-limit recommendation through a Micro-Rule Engine.
- Present SHAP-based explanations to help users inspect influential features.
3. Capital Allocation Optimization
- Optimize a batch of scored transactions with MILP using PuLP and CBC.
- Consider funding availability and risk-related constraints.
- Compare allocation scenarios and inspect the resulting portfolio trade-offs.
- Support what-if analysis rather than treating one optimization result as an automatic business decision.
4. Model Evaluation
- Present model evaluation indicators, including ROC-AUC, Gini, KS, PR-AUC, and Brier Score where available.
- Compare Thick-file and Thin-file approaches.
- Provide analytical context for model performance and its limitations.
5. AI-assisted Analytics
- Integrate a Gemini-powered assistant grounded in curated analytical facts (FACTS).
- Support natural-language questions and controlled, read-only data queries.
- Apply privacy controls to reduce unnecessary exposure of personally identifiable information (PII).
- Keep AI-generated explanations separate from model predictions and optimization results; the assistant must not silently change them.
6. Data Import and Decision Traceability
- Support CSV import for application and transaction workflows.
- Record decision and optimization outputs to support review and traceability.
System Architecture
The application follows a data → model and rules → explanation and privacy → dashboard architecture.
```mermaid
flowchart TD
    A[Home Credit source data] --> B[ETL and feature engineering]
    C[Simulated BNPL and wallet behavior data] --> B
    B --> D[(SQLite: aura_bnpl.db)]
    D --> E[Thick-file / Thin-file Model Router]
    E --> F[LightGBM risk prediction]
    F --> G[Risk tiering and Micro-Rule Engine]
    G --> H[Preliminary limit recommendation]
    F --> I[SHAP explanations]
    G --> J[MILP portfolio optimizer]
    D --> J
    J --> K[Allocation scenarios and decision records]
    D --> L[FACTS and controlled Text-to-SQL]
    L --> M[Gemini AI assistant]
    H --> N[FastAPI]
    I --> N
    K --> N
    M --> N
    N --> O[React / Vite dashboard]
```
Layer	Main components	Responsibility
Data	ETL, feature engineering, SQLite	Prepare and store structured application and transaction data
Models and rules	LightGBM, Model Router, Micro-Rule Engine	Predict risk, assign risk tiers, and suggest preliminary limits
Optimization	MILP, PuLP, CBC	Allocate limited funding across a batch of transactions
Explainability and AI	SHAP, Gemini, FACTS, Text-to-SQL, PrivacyGuard	Explain predictions and answer data questions under controls
Application	React, Vite, FastAPI	Deliver dashboards, workflows, and analytical outputs


Data and Processing
Data Sources
The project uses the Home Credit Default Risk dataset as its historical credit-risk source. The implementation references these files:
- application_train.csv
- bureau.csv
- previous_application.csv
- installments_payments.csv
The project combines selected Home Credit records with simulated BNPL transactions, wallet behavior, and synthetic identifying information for application workflows and dashboard demonstrations. The simulated information is not real customer activity from an operating BNPL provider.
Dataset Preparation
The project report records the following data preparation volumes:
Stage	Records
Records after initial cleaning	307,507
Training set	246,005
Holdout set	61,502
Holdout records selected for simulated BNPL scenarios	30,000


The prepared data is organized into a relational SQLite database containing 10 tables.
Important Target Definition
The original Home Credit TARGET label represents payment difficulty as defined by the source dataset. It does not directly represent First Payment Default (FPD) for BNPL transactions. The project therefore uses the historical label as a proxy for credit-risk analysis in a simulated BNPL scenario; it does not claim to validate FPD performance on real BNPL data.
Model Evaluation
AURA-DSS includes two LightGBM branches:
- Thick-file: designed for applicants with more available credit-history information.
- Thin-file: designed for applicants with more limited credit-history information.
The project report documents the following Thick-file evaluation results:
Metric	Thick-file result
Number of features	188
ROC-AUC	0.7900
Gini	0.5800
KS	0.4357
PR-AUC	0.2911
Brier Score	0.06547


A Thin-file ROC-AUC of 0.7704 was also calculated for a reference comparison. The project report notes that the Thin-file evaluation requires further verification of the holdout and model-selection procedure; it should therefore be treated as an exploratory/reference result rather than a fully confirmed benchmark.

SHAP analysis was used to inspect feature contributions for the Thick-file model. The documented analysis used a sample of 5,000 holdout records; the reported feature-importance analysis should not be interpreted as a complete explanation of every model branch.
Capital Allocation Optimization
The portfolio optimization component formulates funding allocation as a Mixed-Integer Linear Programming (MILP) problem and solves it with PuLP / CBC.

The optimization workflow:
- Takes a batch of scored transactions and funding/risk parameters as input.
- Selects transactions subject to configured liquidity and risk constraints.
- Produces an allocation proposal and portfolio-level outcome indicators.
- Supports what-if analysis and comparison with baseline strategies.
In the documented functional test, CBC returned an Optimal solver status for a batch of 1,000 transactions. The project also reports a simulation comparison across four strategies: FIFO, manual business rules, ML + FIFO, and the AURA risk-tiering + MILP approach. These are simulation and backtesting results, not realized BNPL business outcomes.
AI Assistant and Data Controls
The AI assistant uses Google Gemini together with curated FACTS and controlled Text-to-SQL to help users explore analytical information. The intended workflow is to retrieve relevant facts or execute permitted read-only queries, then summarize the results in natural language.

The AI assistant is designed as an explanatory interface. It does not independently alter risk scores, risk tiers, credit-limit outputs, or MILP allocation decisions. API credentials must remain on the server side; do not expose Gemini keys in frontend code or public repositories.
Technology Stack
Area	Technologies
Programming and data processing	Python, Pandas, NumPy
Backend and API	FastAPI, Pydantic
Frontend	React, Vite
Database	SQLite
Machine learning	LightGBM
Model explainability	SHAP
Optimization	MILP, PuLP, CBC
Generative AI	Google Gemini, FACTS, controlled Text-to-SQL
Data preparation	ETL, feature engineering, CSV processing


Run Locally
The commands below reflect the FastAPI entry point and runtime configuration used by the project. Install dependencies from the repository's dependency file and make sure the required model artifacts and database are available before starting the application.

1. Prepare the environment
python -m venv .venv
Activate the environment:
# Windows PowerShell
.venv\Scripts\Activate.ps1

# macOS / Linux
source .venv/bin/activate
Install the dependencies listed in the repository:
pip install -r requirements.txt
2. Configure the data and model directory
Set AURA_BASE to the directory that contains the runtime data and model artifacts. The backend expects paths such as:
<AURA_BASE>/
├── aura_bnpl.db
├── fpd_model_v1/
├── fpd_model_thin/
└── hinh/
The trained model directories must contain the model files required by the inference code; metadata files alone are not sufficient to run the trained LightGBM models.
3. Set environment variables
Example for Windows PowerShell:
$env:AURA_BASE = "C:\path\to\aura_data"
$env:AURA_DEMO = "0"
$env:GEMINI_API_KEY = "YOUR_GEMINI_API_KEY"
# Optional: enable API token protection when exposing the service
$env:AURA_ACCESS_TOKEN = "YOUR_ACCESS_TOKEN"
- AURA_BASE: directory containing the SQLite database and model/data artifacts.
- AURA_DEMO=1: force the demo implementation. Use 0 for the trained-model path when all required artifacts are available.
- GEMINI_API_KEY: Gemini API key, used by the backend only.
- AURA_ACCESS_TOKEN: optional API access token; when configured, protected API requests must include the corresponding X-Aura-Token header.
Security: Never commit API keys, access tokens, private datasets, customer records, or other confidential artifacts to GitHub.
4. Start the backend
Run this command from the directory containing api.py:
uvicorn api:app --host 0.0.0.0 --port 8000
When the bundled web_build frontend is present, the FastAPI application can serve the dashboard. The FastAPI interactive API documentation is normally available at http://localhost:8000/docs.
Limitations and Responsible Use
- Simulated BNPL data: BNPL transactions and wallet behavior are simulated. The results do not establish performance on live BNPL portfolios.
- Target mismatch: Home Credit TARGET is not the same as BNPL First Payment Default. A dedicated FPD dataset and target definition are required for real FPD validation.
- Thin-file evaluation: The reported Thin-file AUC is a reference calculation and requires further validation before being treated as a confirmed benchmark.
- Latency: The project report records model inference P99 of 102.0 ms and end-to-end P99 of 587.8 ms; the stated sub-50 ms inference target was not achieved.
- Human oversight: Risk tiers, suggested limits, and allocation outputs are decision-support recommendations. A qualified human decision-maker must review them before any real-world action.
- Not production-ready: The prototype does not connect to a live payment gateway, core banking platform, or real disbursement process.
Project Context
- Project: AURA-DSS — BNPL Credit Decision Support System
- Institution: Van Lang University, Faculty of Information Technology
- Course: Decision Support Systems
- Project type: Academic team project / prototype
This README describes the academic prototype and its documented evaluation scope. Results should be interpreted within the stated data, validation, and simulation limitations
