import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Scale, Globe, ArrowRight, CheckCircle, Heart } from 'lucide-react';
import justicePeaceImg from '../assets/justice_and_peace.png';
import communityImg from '../assets/community_service.png';
import './Home.css';

const Home = () => {
  const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: "easeOut" }
  };

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div className="home-container">
      <header className="hero-section">
        <motion.div 
          className="hero-content"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="hero-badge">
            <Globe size={16} />
            <span>Advancing Global Truth & Peace</span>
          </div>
          <h1>Empowering Humanity Through <span className="highlight">Verified Truth</span></h1>
          <p>
            In a world fragmented by misinformation, we build bridges of understanding. 
            Truth is not just data—it is the foundation of justice and the path to lasting peace.
          </p>
          <div className="cta-group">
            <Link to="/detector" className="cta-button">
              Start Verifying <ArrowRight size={20} />
            </Link>
            <button className="secondary-button">
              Learn Our Mission
            </button>
          </div>
        </motion.div>
        <motion.div 
          className="hero-image-wrapper"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <img src={justicePeaceImg} alt="Justice and Peace" className="hero-image" />
        </motion.div>
      </header>

      <motion.section 
        className="stats-section"
        variants={staggerContainer}
        initial="initial"
        whileInView="animate"
        viewport={{ once: true }}
      >
        <motion.div className="stat-item" variants={fadeInUp}>
          <span className="stat-number">99.9%</span>
          <span className="stat-label">Model Accuracy</span>
        </motion.div>
        <motion.div className="stat-item" variants={fadeInUp}>
          <span className="stat-number">10k+</span>
          <span className="stat-label">Verified Articles</span>
        </motion.div>
        <motion.div className="stat-item" variants={fadeInUp}>
          <span className="stat-number">24/7</span>
          <span className="stat-label">Community Support</span>
        </motion.div>
      </motion.section>

      <section className="mission-section">
        <motion.div 
          className="mission-image-wrapper"
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <img src={communityImg} alt="Community Service" className="mission-image" />
        </motion.div>
        <div className="mission-content">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            Truth is a Community Service
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
          >
            We believe that a well-informed community is a peaceful one. 
            Misinformation creates divides; verification builds trust. 
            Our advanced AI helps you navigate the complex landscape of digital information.
          </motion.p>
          <motion.div 
            className="features"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <motion.div className="feature-card" variants={fadeInUp}>
              <div className="feature-icon"><Scale size={24} /></div>
              <h3>Social Justice</h3>
              <p>Ensuring every voice is heard through the lens of verified facts.</p>
            </motion.div>
            <motion.div className="feature-card" variants={fadeInUp}>
              <div className="feature-icon"><Heart size={24} /></div>
              <h3>Global Peace</h3>
              <p>Reducing conflict by eliminating deceptive narratives and propaganda.</p>
            </motion.div>
            <motion.div className="feature-card" variants={fadeInUp}>
              <div className="feature-icon"><Shield size={24} /></div>
              <h3>Data Integrity</h3>
              <p>Using state-of-the-art ML models to safeguard information quality.</p>
            </motion.div>
            <motion.div className="feature-card" variants={fadeInUp}>
              <div className="feature-icon"><CheckCircle size={24} /></div>
              <h3>Universal Access</h3>
              <p>Making high-level verification tools available to everyone, everywhere.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <motion.section 
        className="peace-justice-section"
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <p className="slogan-text">
          "Where truth prevails, justice follows and peace flourishes."
        </p>
        <div className="cta-group" style={{ justifyContent: 'center' }}>
          <Link to="/detector" className="cta-button">
            Join the Movement <ArrowRight size={20} />
          </Link>
        </div>
      </motion.section>
    </div>
  );
};

export default Home;

