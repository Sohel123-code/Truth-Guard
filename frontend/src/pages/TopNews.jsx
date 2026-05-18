import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, RefreshCw, ExternalLink, Calendar, Clock, AlertCircle } from 'lucide-react';
import './TopNews.css';

const TopNews = () => {
  const [articles, setArticles] = useState([]);
  const [rawContent, setRawContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('http://localhost:5000/top-news');
      const data = response.data;
      if (data.articles && data.articles.length > 0) {
        setArticles(data.articles);
      } else {
        // Fallback: show raw content
        setRawContent(data.raw || '');
        setArticles([]);
      }
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching news:', err);
      setError('Failed to fetch the latest news. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
    const interval = setInterval(fetchNews, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  const stagger = {
    animate: { transition: { staggerChildren: 0.08 } }
  };

  const cardVariant = {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <div className="top-news-container">
      <header className="news-header">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="header-content"
        >
          <div className="badge">
            <Globe size={16} />
            <span>Real-time Global Updates</span>
          </div>
          <h1>World News <span className="highlight">Pulse</span></h1>
          <p>Top 10 headlines curated by Agentic AI for Peace &amp; Justice</p>
        </motion.div>

        <div className="header-actions">
          <div className="update-info">
            <Clock size={15} />
            <span>Updated: {lastUpdated.toLocaleTimeString()}</span>
          </div>
          <button
            className={`refresh-button ${loading ? 'spinning' : ''}`}
            onClick={fetchNews}
            disabled={loading}
          >
            <RefreshCw size={18} />
            <span>{loading ? 'Refreshing...' : 'Refresh Now'}</span>
          </button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {loading && articles.length === 0 ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="loading-state">
            <div className="loader"></div>
            <p>AI Agent is scanning global headlines…</p>
          </motion.div>
        ) : error ? (
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="error-state">
            <AlertCircle size={40} />
            <p>{error}</p>
            <button onClick={fetchNews}>Retry</button>
          </motion.div>
        ) : articles.length > 0 ? (
          <motion.div key="cards" variants={stagger} initial="initial" animate="animate" className="articles-grid">
            {articles.map((article, i) => (
              <motion.article key={i} variants={cardVariant} className="article-card">
                <div className="article-index">{String(i + 1).padStart(2, '0')}</div>
                <div className="article-body">
                  <div className="article-meta">
                    <span className="article-source">{article.source}</span>
                  </div>
                  <h2 className="article-title">{article.title}</h2>
                  <p className="article-summary">{article.summary}</p>
                  {article.peace_note && (
                    <div className="peace-note">
                      <span className="peace-icon">☮</span>
                      <span>{article.peace_note}</span>
                    </div>
                  )}
                  {article.url && (
                    <a href={article.url} target="_blank" rel="noopener noreferrer" className="read-more">
                      Read Full Story <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </motion.article>
            ))}
          </motion.div>
        ) : rawContent ? (
          <motion.div key="raw" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="news-card">
            <div className="card-header">
              <Calendar size={18} />
              <span>{lastUpdated.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div className="agent-report">
              <pre className="raw-content">{rawContent}</pre>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
};

export default TopNews;
