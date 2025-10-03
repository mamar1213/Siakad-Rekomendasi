import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Homepage from './pages/Homepage';
import SchedulingDashboard from './components/SchedulingDashboard';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <header className="app-header">
          <h1>SIKAD - Sistem Rekomendasi Penjadwalan</h1>
          <nav>
            <span className="user-info">Kaprodi</span>
          </nav>
        </header>
        
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Homepage />} />
            <Route path="/scheduling" element={<SchedulingDashboard />} />
            <Route path="*" element={<div className="not-found">Halaman tidak ditemukan</div>} />
          </Routes>
        </main>
        
        <footer className="app-footer">
          <p>&copy; 2024 SIKAD - Universitas Example</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;