import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Groq } from 'groq-sdk';
import { ArrowLeft, BookOpen, BrainCircuit, Info, Loader2 } from 'lucide-react';
import './Explanation.css';

const Explanation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { newsText, verdict, agentDetails, nbPrediction, nbProbability } = location.state || {};
  
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!newsText) {
      navigate('/detector');
      return;
    }

    const fetchExplanation = async () => {
      try {
        const groq = new Groq({
          apiKey: import.meta.env.VITE_GROQ_API_KEY1,
          dangerouslyAllowBrowser: true
        });

        const prompt = `
          You are a professional Fact-Checking Analyst.
          
          ARTICLE TO ANALYZE:
          "${newsText}"
          
          FINAL AGENT VERDICT: ${verdict}
          
          DETAILED AGENT FINDINGS (Web Search Results & Reasoning):
          ${agentDetails}
          
          ML MODEL PREDICTION (Naive Bayes):
          Result: ${nbPrediction}
          Confidence: ${nbProbability}%
          
          TASK:
          Provide a comprehensive, final report explaining the authenticity of this news.
          Your report should integrate the findings from the Real-time Agent (Web search/News API) and the ML Pattern model.
          Break down your analysis into:
          1. Cross-Verification Analysis (How do the different models and searches agree or disagree?)
          2. Linguistic & Pattern Recognition (ML model insights)
          3. Live Evidence & Source Tracking (Agent insights)
          4. Final Expert Conclusion
          
          Format the report with clear headings and a professional, official tone.
          CRITICAL: Do not use markdown formatting. Do not use stars (*) for bolding or lists. Do not use hashtags (#) for headers. Use plain text only. Use clear spacing and simple text headers. Keep it clean and highly readable.
        `;

        const chatCompletion = await groq.chat.completions.create({
          messages: [{ role: 'user', content: prompt }],
          model: 'llama-3.1-8b-instant',
        });

        setExplanation(chatCompletion.choices[0].message.content);
      } catch (err) {
        console.error(err);
        setError('Failed to generate detailed explanation. Please check your connection and API key.');
      } finally {
        setLoading(false);
      }
    };

    fetchExplanation();
  }, [newsText, verdict, agentDetails, navigate]);

  return (
    <div className="explanation-page animate-fade-in">
      <div className="explanation-container">
        <button className="back-button" onClick={() => navigate('/detector')}>
          <ArrowLeft size={20} /> Back to Detector
        </button>

        <header className="explanation-header">
          <h1>Detailed Verification Analysis</h1>
          <p>Comprehensive breakdown of linguistic patterns, source credibility, and contextual evidence.</p>
        </header>

        <section className="article-preview">
          <div className="preview-label">Article Under Analysis</div>
          <div className="preview-text">"{newsText}"</div>
          <div className={`preview-verdict ${verdict?.toLowerCase().includes('real') ? 'v-real' : 'v-fake'}`}>
            Verdict: {verdict}
          </div>
        </section>

        {loading ? (
          <div className="explanation-loading">
            <Loader2 className="spinner" size={40} />
            <p>Processing deep analysis through neural verification...</p>
          </div>
        ) : error ? (
          <div className="explanation-error">
            <p>{error}</p>
          </div>
        ) : (
          <div className="explanation-content animate-slide-up">
            <div className="content-header">
              <h2>Analysis Report</h2>
            </div>
            <div className="markdown-body">
              {explanation.split('\n').map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explanation;
