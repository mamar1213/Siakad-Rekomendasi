import React from 'react';
import { Link } from 'react-router-dom';

const Homepage = () => {
    return (
        <div className="homepage">
            <div className="hero-section">
                <h1>Selamat Datang di SIKAD</h1>
                <p>Sistem Rekomendasi Penjadwalan Dosen</p>
                
                <div className="feature-cards">
                    <div className="feature-card">
                        <h3>📅 Penjadwalan Otomatis</h3>
                        <p>Sistem rekomendasi cerdas untuk penjadwalan dosen</p>
                    </div>
                    <div className="feature-card">
                        <h3>👨‍🏫 Manajemen Dosen</h3>
                        <p>Kelola ketersediaan dan kompetensi dosen</p>
                    </div>
                    <div className="feature-card">
                        <h3>🏫 Manajemen Ruangan</h3>
                        <p>Optimalkan penggunaan ruangan kuliah</p>
                    </div>
                </div>

                <div className="cta-section">
                    <Link to="/scheduling" className="cta-button">
                        Mulai Penjadwalan →
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Homepage;