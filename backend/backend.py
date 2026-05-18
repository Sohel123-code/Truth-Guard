from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
import os
import pickle
import re
import string
import numpy as np
from dotenv import load_dotenv
from newsapi import NewsApiClient

# Agno imports
from agno.agent import Agent
from agno.models.groq import Groq
from agno.models.openai import OpenAIChat
from agno.team import Team
from agno.tools.duckduckgo import DuckDuckGoTools
import requests
import gdown

load_dotenv()

# ── Google Drive dataset URLs ──────────────────────────────────────────
FAKE_CSV_ID   = "1VsQc8n6vPpXYFU2mzUEDpzSzKnk0BSwV"
TRUE_CSV_ID   = "1R7ZRzkjPMfkoAO5JdK8VGBB-m4LNezyT"

def download_datasets():
    """Download CSVs from Google Drive if not already present (runs on Render startup)."""
    if not os.path.exists("Fake.csv"):
        print("Downloading Fake.csv from Google Drive...")
        gdown.download(
            f"https://drive.google.com/uc?export=download&id={FAKE_CSV_ID}",
            "Fake.csv",
            quiet=False,
            fuzzy=True,
        )
        print("Fake.csv downloaded.")
    else:
        print("Fake.csv already present, skipping download.")

    if not os.path.exists("True.csv"):
        print("Downloading True.csv from Google Drive...")
        gdown.download(
            f"https://drive.google.com/uc?export=download&id={TRUE_CSV_ID}",
            "True.csv",
            quiet=False,
            fuzzy=True,
        )
        print("True.csv downloaded.")
    else:
        print("True.csv already present, skipping download.")

# Always run dataset check at startup
download_datasets()

app = Flask(__name__)

# Allow all origins (set specific origins in production if needed)
CORS(app, resources={r"/*": {"origins": "*"}})

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'}), 200

MODEL_PATH = 'model.pkl'
VECTORIZER_PATH = 'vectorizer.pkl'

# Initialize Clients
newsapi = NewsApiClient(api_key=os.getenv('NEWS_API_KEY'))
ddg_tools_impl = DuckDuckGoTools()

# Explicit Tool Wrappers for reliability
def search_news_api(query: str):
    """Searches for latest articles related to a topic using NewsAPI."""
    try:
        articles = newsapi.get_everything(q=query, sort_by='relevancy', language='en', page_size=5)
        if articles['status'] == 'ok' and articles['totalResults'] > 0:
            results = []
            for art in articles['articles']:
                results.append(f"Title: {art['title']}\nSource: {art['source']['name']}\nDescription: {art['description']}\nURL: {art['url']}\n")
            return "\n".join(results)
        return "No relevant news articles found in NewsAPI."
    except Exception as e:
        return f"NewsAPI Error: {str(e)}"

def web_search(query: str):
    """Searches the web for a given query using DuckDuckGo to verify news claims."""
    try:
        return ddg_tools_impl.duckduckgo_search(query)
    except Exception as e:
        return f"Web Search Error: {str(e)}"

# World News Tools
def fetch_world_news(query: str = "world news"):
    """Fetches top world news from NewsAPI and NewsData.io."""
    results = []
    
    # Source 1: NewsAPI
    try:
        top_headlines = newsapi.get_everything(q='world news', language='en', sort_by='publishedAt', page_size=5)

        if top_headlines['status'] == 'ok':
            for art in top_headlines['articles']:
                results.append({
                    "title": art['title'],
                    "source": art['source']['name'],
                    "description": art['description'],
                    "url": art['url'],
                    "api": "NewsAPI"
                })
    except Exception as e:
        print(f"NewsAPI Error: {e}")

    # Source 2: NewsData.io
    try:
        newsio_key = os.getenv('NEWSIO_API_KEY')
        if newsio_key:
            resp = requests.get(f"https://newsdata.io/api/1/news?apikey={newsio_key}&language=en&q={query}")
            if resp.status_code == 200:
                data = resp.json()
                for art in data.get('results', [])[:5]:
                    results.append({
                        "title": art.get('title'),
                        "source": art.get('source_id'),
                        "description": art.get('description'),
                        "url": art.get('link'),
                        "api": "NewsDataIO"
                    })
    except Exception as e:
        print(f"NewsDataIO Error: {e}")
        
    return results

# Initialize World News Agent (single, efficient Groq agent)
def build_world_news_agent():
    groq_key = os.getenv('GROQ_API_KEY3')
    return Agent(
        model=Groq(id="llama-3.3-70b-versatile", api_key=groq_key),
        description="You are a Global News Analyst and Peace & Justice Specialist.",
        tools=[fetch_world_news],
        instructions=[
            "1. Call fetch_world_news once.",
            "2. Pick the 10 most important stories.",
            "3. Output ONLY a JSON array. Each item: {\"title\": ..., \"source\": ..., \"summary\": ..., \"peace_note\": ..., \"url\": ...}.",
            "4. No extra text, no markdown. Just the raw JSON array."
        ],
        add_datetime_to_context=True
    )






world_news_agent = build_world_news_agent()

# Initialize model and vectorizer
clf = MultinomialNB()
vectorizer = TfidfVectorizer(stop_words='english', max_df=0.7, ngram_range=(1, 2))

# Initialize Agno Agent
def build_agent():
    return Agent(
        model=Groq(id="llama-3.1-8b-instant"),
        markdown=False,
        tools=[search_news_api, web_search],
        instructions=[
            "You are an intelligent Fake News Detection Agent.",
            "You MUST use the provided tools to verify information.",
            "AVAILABLE TOOLS:",
            "1. 'search_news_api': Call this to get current articles on the topic from NewsAPI.",
            "2. 'web_search': Call this to search the web using DuckDuckGo for reports or fact-checks.",
            "",
            "Follow this workflow strictly for every request:",
            "STEP 1: FETCH REAL NEWS - Call 'search_news_api' with the news topic.",
            "STEP 2: WEB VERIFICATION - Call 'web_search' to find similar reports or fact-checks.",
            "STEP 3: CROSS-CHECK - Compare the input text with results from both tools.",
            "STEP 4: DETECT IRREGULAR INPUT - If the input is nonsense, random characters, or lacks context, ask the user for 'correct input'.",
            "STEP 5: FINAL OUTPUT - Return a response structured like this:",
            "JUSTIFICATION: [A 1-2 sentence summary explaining the verdict based on both ML and Web search results]",
            "DETAILED ANALYSIS: [Your deep dive reasoning, source list, and cross-check findings]",
            "Final Verdict: [YOUR_VERDICT]",
            "",
            "Rules:",
            "- The JUSTIFICATION must be brief and professional.",
            "- The DETAILED ANALYSIS must be comprehensive.",
            "- Always use the Verdict Scale: SURE REAL, LIKELY REAL, MAY BE REAL, UNCERTAIN, MAY BE FAKE, LIKELY FAKE, SURE FAKE.",
            "- CRITICAL: Always include 'Final Verdict: [YOUR_VERDICT]' at the very end.",
            "- NO MARKDOWN: Do not use stars (*), bolding (**), or hashtags (#). Use plain text only. Keep it clean and readable."
        ],
        add_datetime_to_context=True
    )

agent = build_agent()

def clean_text(text):
    text = text.lower()
    text = re.sub(r'\[.*?\]', '', text)
    text = re.sub(r"\\W"," ",text) 
    text = re.sub(r'https?://\S+|www\.\S+', '', text)
    text = re.sub(r'<.*?>+', '', text)
    text = re.sub('[%s]' % re.escape(string.punctuation), '', text)
    text = re.sub(r'\n', '', text)
    text = re.sub(r'\w*\d\w*', '', text)    
    return text

def train_model():
    print("Training Naive Bayes model...")
    if not os.path.exists("Fake.csv") or not os.path.exists("True.csv"):
        print("Error: Fake.csv or True.csv missing!")
        return
    df_fake = pd.read_csv("Fake.csv")
    df_true = pd.read_csv("True.csv")
    df_fake["text"] = df_fake["title"] + " " + df_fake["text"]
    df_true["text"] = df_true["title"] + " " + df_true["text"]
    df_fake["label"] = 0
    df_true["label"] = 1
    df = pd.concat([df_fake, df_true], axis=0)
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)
    df["text"] = df["text"].fillna("").apply(clean_text)
    X = vectorizer.fit_transform(df["text"])
    y = df["label"]
    clf.fit(X, y)
    with open(MODEL_PATH, 'wb') as f:
        pickle.dump(clf, f)
    with open(VECTORIZER_PATH, 'wb') as f:
        pickle.dump(vectorizer, f)
    print("Naive Bayes model trained and saved!")

if not os.path.exists(MODEL_PATH) or not os.path.exists(VECTORIZER_PATH):
    print("Model not found — training from CSVs...")
    train_model()
else:
    print("Loading existing Naive Bayes model from disk...")
    with open(MODEL_PATH, 'rb') as f:
        clf = pickle.load(f)
    with open(VECTORIZER_PATH, 'rb') as f:
        vectorizer = pickle.load(f)
    print("Model loaded successfully.")

@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()
    if not data or 'text' not in data:
        return jsonify({'error': 'No text provided'}), 400
    text = data['text']
    if not text.strip():
        return jsonify({'error': 'Empty text provided'}), 400
        
    # 1. Naive Bayes Prediction
    cleaned_text = clean_text(text)
    X_test = vectorizer.transform([cleaned_text])
    nb_prediction = clf.predict(X_test)[0]
    probs = clf.predict_proba(X_test)[0]
    nb_probability = float(max(probs) * 100)
    nb_result = "Real News" if nb_prediction == 1 else "Fake News"
    
    # 2. Agentic AI Verification
    agent_reasoning = ""
    agent_verdict = "UNCERTAIN"
    justification = ""
    detailed_analysis = ""
    
    try:
        prompt = f"Input News: {text}\nML Model Prediction: {nb_result} ({nb_probability}% confidence).\nPlease follow your steps to verify."
        agent_response = agent.run(prompt)
        agent_reasoning = agent_response.content
        
        # Extract Justification
        just_match = re.search(r"JUSTIFICATION:\s*(.*?)(?=\s*DETAILED ANALYSIS:|$)", agent_reasoning, re.DOTALL | re.IGNORECASE)
        if just_match:
            justification = just_match.group(1).strip()
            
        # Extract Detailed Analysis
        detail_match = re.search(r"DETAILED ANALYSIS:\s*(.*?)(?=\s*Final Verdict:|$)", agent_reasoning, re.DOTALL | re.IGNORECASE)
        if detail_match:
            detailed_analysis = detail_match.group(1).strip()
        
        # Extract Verdict
        verdict_match = re.search(r"Final Verdict:\s*(SURE REAL|LIKELY REAL|MAY BE REAL|UNCERTAIN|MAY BE FAKE|LIKELY FAKE|SURE FAKE)", agent_reasoning, re.IGNORECASE)
        if verdict_match:
            agent_verdict = verdict_match.group(1).upper()
        
        # Check for irregular input request
        if "correct input" in agent_reasoning.lower():
            agent_verdict = "IRREGULAR"
            justification = "The input provided appears to be irregular or lacks sufficient news context."
            
    except Exception as e:
        agent_reasoning = f"Agent verification failed: {str(e)}"
        justification = "Agent verification encountered an error."
    
    return jsonify({
        'prediction': nb_result, 
        'is_real': bool(nb_prediction == 1),
        'nb_probability': round(nb_probability, 2),
        'agent_justification': justification,
        'agent_details': detailed_analysis,
        'agent_verdict': agent_verdict
    })

@app.route('/top-news', methods=['GET'])
def get_top_news():
    try:
        response = world_news_agent.run("Fetch the top 10 world news stories for today and return as a JSON array.")
        content = response.content
        
        # Try to extract a JSON array from the agent's output
        import json as json_lib
        articles = []
        try:
            # Find JSON array in the response
            start = content.find('[')
            end = content.rfind(']') + 1
            if start != -1 and end > start:
                articles = json_lib.loads(content[start:end])
        except Exception:
            pass
        
        return jsonify({
            'articles': articles,
            'raw': content  # fallback
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
