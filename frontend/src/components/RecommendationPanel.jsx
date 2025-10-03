import React from 'react';

const RecommendationPanel = ({ recommendations, onAccept, onReject }) => {
    return (
        <div className="recommendation-panel">
            <h3>Rekomendasi Penjadwalan</h3>
            <div className="recommendations-grid">
                {recommendations.map((rec, index) => (
                    <div key={index} className="recommendation-card">
                        <div className="card-header">
                            <h4>Opsi {index + 1}</h4>
                            <span className={`confidence-score ${getScoreClass(rec.confidence_score)}`}>
                                {Math.round(rec.confidence_score * 100)}% Match
                            </span>
                        </div>
                        
                        <div className="card-body">
                            <div className="info-row">
                                <strong>Dosen:</strong> 
                                <span>{rec.nama_dosen}</span>
                            </div>
                            <div className="info-row">
                                <strong>Mata Kuliah:</strong> 
                                <span>{rec.nama_mata_kuliah}</span>
                            </div>
                            <div className="info-row">
                                <strong>Waktu:</strong> 
                                <span>{rec.hari}, {formatTime(rec.jam_mulai)} - {formatTime(rec.jam_selesai)}</span>
                            </div>
                            <div className="info-row">
                                <strong>Ruangan:</strong> 
                                <span>{rec.nama_ruangan} (Kap: {rec.kapasitas_ruangan})</span>
                            </div>
                            <div className="info-row">
                                <strong>Skor Kepercayaan:</strong> 
                                <span>{Math.round(rec.confidence_score * 100)}%</span>
                            </div>
                        </div>
                        
                        <div className="card-actions">
                            <button 
                                className="btn-accept"
                                onClick={() => onAccept(rec)}
                            >
                                ✓ Terima
                            </button>
                            <button 
                                className="btn-reject"
                                onClick={() => onReject(rec)}
                            >
                                ✕ Tolak
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Helper function untuk menentukan class score
const getScoreClass = (score) => {
    if (score >= 0.8) return 'high';
    if (score >= 0.6) return 'medium';
    return 'low';
};

// Helper function untuk format waktu
const formatTime = (timeString) => {
    if (!timeString) return '';
    // Convert "14:40:00" to "14:40"
    return timeString.substring(0, 5);
};

export default RecommendationPanel;