import requests, os
from dotenv import load_dotenv
load_dotenv()
key = os.getenv('GROQ_API_KEY')
r = requests.get('https://api.groq.com/openai/v1/models', headers={'Authorization': f'Bearer {key}'})
models = [(m['id'], m.get('context_window','?')) for m in r.json()['data']]
for m in models:
    print(m)
