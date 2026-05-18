import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, List, Globe, BarChart3 } from 'lucide-react';
import './AgenticReview.css';

const AgenticReview = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { newsText, verdict, agentDetails, nbPrediction, nbProbability } = location.state || {};

  if (!newsText) {
    navigate('/detector');
    return null;
  }

  return (
    <div className="review-page animate-fade-in">
      <div className="review-container">
        <button className="back-button" onClick={() => navigate('/detector')}>
          <ArrowLeft size={20} /> Back to Detector
        </button>

        <header className="review-header">
          <ShieldCheck size={48} className="review-icon" />
          <h1>Agentic Evidence Review</h1>
          <p>Detailed verification results from the real-time search agent and pattern analysis model.</p>
        </header>

        <div className="review-grid">
          {/* Main Reasoning */}
          <section className="review-section main-reasoning">
            <div className="section-header">
              <List size={22} /> <h2>Verification Details</h2>
            </div>
            <div className="reasoning-content">
              {agentDetails ? (
                agentDetails.split('\n').map((line, i) => (
                  <p key={i}>{line}</p>
                ))
              ) : (
                <p>No detailed reasoning available for this prediction.</p>
              )}
            </div>
          </section>

          {/* Sidebar Stats */}
          <aside className="review-sidebar">
            <div className="sidebar-card">
              <div className="sidebar-header">
                <BarChart3 size={20} /> <h3>Model Consensus</h3>
              </div>
              <div className="verdict-pill">
                Status: <strong>{verdict}</strong>
              </div>
              <div className="ml-stat">
                <label>Pattern Match:</label>
                <span>{nbPrediction} ({nbProbability}%)</span>
              </div>
            </div>

            <div className="sidebar-card info-card">
              <div className="sidebar-header">
                <Globe size={20} /> <h3>Process</h3>
              </div>
              <ul className="process-list">
                <li>1. Text cleaned & vectorized</li>
                <li>2. Naive Bayes classification</li>
                <li>3. Real-time NewsAPI fetch</li>
                <li>4. DuckDuckGo web search</li>
                <li>5. Final Agentic cross-check</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default AgenticReview;
