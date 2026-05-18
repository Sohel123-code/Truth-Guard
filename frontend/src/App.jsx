import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import Home from './pages/Home';
import FakeNewsDetector from './pages/FakeNewsDetector';
import Explanation from './pages/Explanation';
import AgenticReview from './pages/AgenticReview';
import TopNews from './pages/TopNews';

function App() {
  return (
    <div className="app-container">
      <NavBar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/detector" element={<FakeNewsDetector />} />
          <Route path="/explanation" element={<Explanation />} />
          <Route path="/review" element={<AgenticReview />} />
          <Route path="/top-news" element={<TopNews />} />
        </Routes>
      </main>
    </div>
  );
}


export default App;
