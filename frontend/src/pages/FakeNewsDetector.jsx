import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck, Trash2 } from 'lucide-react';
import './FakeNewsDetector.css';

const FakeNewsDetector = () => {
  const navigate = useNavigate();
  const [newsText, setNewsText] = useState(localStorage.getItem('truthguard_news') || '');
  const [result, setResult] = useState(JSON.parse(localStorage.getItem('truthguard_result')) || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem('truthguard_news', newsText);
  }, [newsText]);

  useEffect(() => {
    localStorage.setItem('truthguard_result', JSON.stringify(result));
  }, [result]);

  const handleClear = () => {
    setNewsText('');
    setResult(null);
    setError('');
    localStorage.removeItem('truthguard_news');
    localStorage.removeItem('truthguard_result');
  };

  const handleVerify = async () => {
    if (!newsText.trim()) {
      setError('Please enter some news text to verify.');
      return;
    }
    
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const response = await axios.post('http://127.0.0.1:5000/predict', {
        text: newsText
      });
      setResult(response.data);
    } catch (err) {
      setError('Failed to connect to the prediction server. Ensure the backend is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoToExplanation = () => {
    if (!result) return;
    navigate('/explanation', { 
      state: { 
        newsText, 
        verdict: result.agent_verdict,
        agentDetails: result.agent_details,
        nbPrediction: result.prediction,
        nbProbability: result.nb_probability
      } 
    });
  };

  const handleGoToReview = () => {
    if (!result) return;
    navigate('/review', { 
      state: { 
        newsText, 
        verdict: result.agent_verdict,
        agentDetails: result.agent_details,
        nbPrediction: result.prediction,
        nbProbability: result.nb_probability
      } 
    });
  };

  return (
    <div className="detector-container animate-fade-in">
      <div className="detector-header">
        <ShieldCheck size={48} className="header-icon" />
        <h1>TruthGuard News Detector</h1>
        <p>Advanced hybrid verification using Multinomial Naive Bayes and Real-time Agentic AI.</p>
      </div>

      <div className="detector-box">
        <textarea
          className="news-input"
          placeholder="Paste news article text here..."
          value={newsText}
          onChange={(e) => setNewsText(e.target.value)}
          rows={10}
        />
        
        {error && (
          <div className="error-message">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        <div className="action-buttons">
          <button 
            className="verify-button" 
            onClick={handleVerify}
            disabled={loading || !newsText.trim()}
          >
            {loading ? (
              <><Loader2 className="spinner" size={20} /> Analyzing...</>
            ) : (
              'Verify News'
            )}
          </button>

          {(result || newsText) && (
            <button className="clear-button" onClick={handleClear} disabled={loading}>
              <Trash2 size={18} /> Clear
            </button>
          )}
        </div>

        {result && (
          <div className="results-wrapper">
            <div className={`agent-verdict-card animate-slide-up ${
              ['SURE REAL', 'LIKELY REAL', 'MAY BE REAL'].includes(result.agent_verdict) ? 'verdict-real' : 
              ['SURE FAKE', 'LIKELY FAKE', 'MAY BE FAKE'].includes(result.agent_verdict) ? 'verdict-fake' : 
              result.agent_verdict === 'IRREGULAR' ? 'verdict-irregular' : 'verdict-uncertain'
            }`}>
              <div className="verdict-header-container">
                <div className="verdict-header">
                  <ShieldCheck size={40} />
                  <div className="verdict-text">
                    <h2>
                      {result.agent_verdict === 'IRREGULAR' ? 'Irregular Input Detected' : `Final Verdict: ${result.agent_verdict}`}
                    </h2>
                    <p>
                      {result.agent_verdict === 'SURE REAL' && 'Fact-checked and confirmed by multiple reliable sources.'}
                      {result.agent_verdict === 'LIKELY REAL' && 'Verified by AI Agent through cross-referencing news sources.'}
                      {result.agent_verdict === 'MAY BE REAL' && 'Supporting evidence found, though not definitive.'}
                      {result.agent_verdict === 'MAY BE FAKE' && 'Some red flags or conflicting information detected.'}
                      {result.agent_verdict === 'LIKELY FAKE' && 'Identified as misinformation through web verification.'}
                      {result.agent_verdict === 'SURE FAKE' && 'Confirmed as fabricated by fact-checking organizations.'}
                      {result.agent_verdict === 'UNCERTAIN' && 'Verification inconclusive based on available web data.'}
                      {result.agent_verdict === 'IRREGULAR' && 'Please provide a clear news headline or article for analysis.'}
                    </p>
                  </div>
                </div>
                {result.agent_verdict !== 'IRREGULAR' && (
                  <div className="explain-btn-wrapper">
                    <button className="explain-btn secondary" onClick={handleGoToExplanation}>
                      Direct AI Explanation
                    </button>
                    <button className="explain-btn" onClick={handleGoToReview}>
                      Detailed Review by Agentic AI
                    </button>
                  </div>
                )}
              </div>
            </div>

            {result.agent_justification && (
              <div className="agent-justification-card animate-slide-up delay-1">
                <div className="agent-header">
                  <div className="agent-header-top">
                    <ShieldCheck className="agent-icon" size={20} />
                    <h3>AI Justification</h3>
                  </div>
                </div>
                <div className="agent-text">
                  {result.agent_justification}
                </div>
              </div>
            )}

            <div className="ml-mini-card animate-slide-up delay-2">
              <div className="ml-mini-header">
                <AlertCircle size={18} />
                <span>ML Sub-module Analysis</span>
              </div>
              <div className="ml-mini-content">
                <p>Pattern Match: <strong>{result.prediction}</strong></p>
                <div className="mini-prob-bg">
                  <div className="mini-prob-fill" style={{ 
                    width: `${result.nb_probability}%`, 
                    backgroundColor: result.is_real ? 'var(--success)' : 'var(--error)' 
                  }}></div>
                </div>
                <span className="mini-prob-label">{result.nb_probability}%</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FakeNewsDetector;
