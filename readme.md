<div align="center">
  <h1>🧠 Hybrid Intelligence Portfolio System</h1>
  <p><em>An Advanced Autonomous Multi-Agent Asset Management Framework</em></p>
  <p><strong>Status:</strong> Projet de Fin d'Études</p>
</div>
<img width="1408" height="768" alt="Gemini_Generated_Image_5h3vhl5h3vhl5h3v (1)" src="https://github.com/user-attachments/assets/751d73e2-90d4-4076-aaaa-1fa0d4bd2b11" />

<hr />

## 🌟 Executive Summary
The **Hybrid Intelligence Portfolio System** represents a paradigm shift in autonomous wealth management. By bridging the gap between rigorous quantitative finance— utilizing Hidden Markov Models (HMM), Random Forests, and Monte Carlo simulations—and cutting-edge Large Language Model (LLM) orchestration, this system creates a deeply resilient, adaptive, and self-supervising investment pipeline.

Designed meticulously for academic and governmental review, this architecture proves the feasibility of fully autonomous financial intelligence operating in non-stationary markets, with built-in systemic risk supervision and cognitive behavioral user profiling.

---

## 🏗️ Architecture: The 5-Agent Paradigm
The system is decentralized into five highly specialized, autonomous AI agents. Rather than relying on a single monolithic model, these agents operate chronologically, forming an immutable "Chain of Thought" data pipeline. 

### 📡 Agent 1: Macro & Market Intelligence
**The Sentinel.** Ingests multi-asset telemetry from Binance and macroeconomic indicators from FRED. It employs a mathematical Ensemble Regime Detector (HMM + RF) and Volatility Classifiers to identify broader structural market regimes. Finally, an LLM synthesizes these hard-quant metrics into a structured financial narrative.

### 🧠 Agent 2: DAQ (Cognitive & Behavioral Profiling)
**The Psychologist.** Translates standard user risk-questionnaires into a highly dynamic psychometric matrix. It identifies behavioral biases (loss aversion, overconfidence) and establishes a psychological baseline to ensure the portfolio matches the true cognitive risk appetite of the investor, not just their stated goals.

### ♟️ Agent 3: Portfolio Strategist
**The Allocator.** The core quantitative engine. It receives the market regime from Agent 1 and the behavioral constraints from Agent 2, subsequently deploying advanced mathematical optimizers (Mean-Variance, Black-Litterman abstractions) to compute dynamic capital asset weightings perfectly tuned to the current timeline.

### 🛡️ Agent 4: Meta-Risk & Supervision
**The Auditor.** An overriding meta-cognitive supervisor. Agent 4 runs adversarial scenarios and Monte Carlo simulations on Agent 3's proposed allocation. If the allocation breaches systemic risk thresholds, Agent 4 possesses unilateral authority to veto the allocation, enforcing an emergency shift to cash equivalents or safe-haven assets.

### 📰 Agent 5: News Sentiment Intelligence
**The Wall Street Wire.** A 10-step, state-of-the-art Natural Language Processing (NLP) pipeline. It scrapes global news feeds, generates vector embeddings (using `sentence-transformers`), performs semantic deduplication, and scores financial impact using `ProsusAI/finbert`. It specializes in detecting Black Swan macro events before they impact the primary price-action models.

---

## 💻 Technology Stack & Engineering

### ⚙️ Backend & Machine Learning Ecosystem
- **Core Languages:** Python 3.10+
- **Web API Engine:** FastAPI, Uvicorn (RESTful architectures with extreme concurrency)
- **Quantitative Engine:** `scikit-learn`, `hmmlearn`, `pandas`, `numpy`, `scipy`
- **NLP & LLM Generation:** Google Gemini AI API, HuggingFace (`transformers`, `sentence-transformers`), `spaCy`
- **Ingestion Nodes:** Requests, FRED API, TwelveData, Binance API

### 📱 Frontend Mobile Dashboard
- **Framework:** React Native 0.83+
- **Build System:** Expo 55, EAS (Expo Application Services)
- **UI & Animations:** React Native Reanimated, Expo Blur, Expo Linear Gradient
- **Navigation:** Expo Router

---

## ⚙️ Resilience & Honesty in Design (Graceful Degradation)
In the spirit of absolute engineering honesty, the system is designed with **Graceful Degradation**. Financial APIs (like FRED or News providers) often experience rate limits or downtime. If an API request fails, the Agents seamlessly fall back to synthetic Mock Data or secondary quantitative estimation constraints. The pipeline state flags structural "degraded quality" to the user, yet the orchestration *never crashes*.

---

## 🚀 Getting Started (For Collaborators)

We have standardized the setup process using **Docker** so you can run the backend and the Next.js web application instantly without worrying about local Python or Node environments.

### 1. Unified Setup (Recommended)
1. Ensure [Docker Desktop](https://www.docker.com/products/docker-desktop/) is installed and running.
2. Double-click the `setup.bat` (Windows) or run `./setup.sh` (Mac/Linux).
   - *This will auto-generate your `.env` file and boot the containers.*
3. Open your `.env` file and insert your API Keys (`GEMINI_API_KEY`, etc.).
4. The system is now live!
   - **Backend API & Swagger Docs:** `http://localhost:8000/api/docs`
   - **Next.js Webapp:** `http://localhost:3000`

### 2. Manual setup (Without Docker)
If you prefer not to use Docker:
```bash
# Backend (Python)
pip install -r requirements.txt
python main.py --init-db
uvicorn api.server:app --reload --port 8000

# Webapp (Next.js)
cd webapp
npm install && npm run dev
```

### 3. Mobile Client Deployment
The Expo Mobile app requires local execution to communicate with your device/emulator. We do not Dockerize the mobile runner.
```bash
cd mobile
npm install
# Start the Expo bundler for iOS/Android
npx expo start -c
```
> **Note for Mobile Devs:** If you are running on a physical device, open `mobile/services/apiClient.ts` and change `YOUR_PC_IP` to your actual machine's IP address on the local network (e.g., `192.168.1.x`).

---

<div align="center">
  <i>Developed to the highest academic standards. Validated for intelligence resilience.</i>
</div>
