import React, { useState, useEffect } from 'react';
import RecommendationPanel from './RecommendationPanel';
import '../App.css';

const SchedulingDashboard = () => {
    const [mataKuliahList, setMataKuliahList] = useState([]);
    const [selectedMataKuliah, setSelectedMataKuliah] = useState('');
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    // Load mata kuliah yang perlu dijadwalkan
    useEffect(() => {
        loadMataKuliah();
    }, []);

    const loadMataKuliah = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/scheduling/mata-kuliah/pending');
            const data = await response.json();
            
            if (data.success) {
                setMataKuliahList(data.data);
            } else {
                setMessage('Gagal memuat data mata kuliah');
            }
        } catch (error) {
            console.error('Error loading mata kuliah:', error);
            setMessage('Error: ' + error.message);
        }
    };

    const generateRecommendations = async (mataKuliahId) => {
        if (!mataKuliahId) return;
        
        setLoading(true);
        setMessage('');
        try {
            const response = await fetch(`http://localhost:5000/api/scheduling/recommendations/${mataKuliahId}`);
            const data = await response.json();
            
            if (data.success) {
                setRecommendations(data.data);
                if (data.data.length === 0) {
                    setMessage('Tidak ada rekomendasi yang tersedia untuk mata kuliah ini.');
                }
            } else {
                setMessage('Gagal menghasilkan rekomendasi: ' + data.message);
            }
        } catch (error) {
            console.error('Error generating recommendations:', error);
            setMessage('Error: ' + error.message);
        }
        setLoading(false);
    };

    const handleAccept = async (recommendation) => {
        try {
            const response = await fetch('http://localhost:5000/api/scheduling/recommendations/accept', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify({ recommendation })
            });
            
            const data = await response.json();
            
            if (data.success) {
                setMessage('Jadwal berhasil disimpan!');
                // Hapus rekomendasi yang diterima dari list
                setRecommendations(prev => 
                    prev.filter(rec => 
                        !(rec.id_dosen === recommendation.id_dosen && 
                          rec.id_mata_kuliah === recommendation.id_mata_kuliah &&
                          rec.hari === recommendation.hari &&
                          rec.jam_mulai === recommendation.jam_mulai)
                    )
                );
                
                // Refresh list mata kuliah pending
                loadMataKuliah();
                
                // Reset selected mata kuliah
                setSelectedMataKuliah('');
            } else {
                setMessage('Gagal menyimpan jadwal: ' + data.message);
            }
        } catch (error) {
            console.error('Error accepting recommendation:', error);
            setMessage('Error: ' + error.message);
        }
    };

    const handleReject = async (recommendation) => {
        try {
            const response = await fetch('http://localhost:5000/api/scheduling/recommendations/reject', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify({ recommendation })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Hapus rekomendasi yang ditolak dari list
                setRecommendations(prev => 
                    prev.filter(rec => 
                        !(rec.id_dosen === recommendation.id_dosen && 
                          rec.id_mata_kuliah === recommendation.id_mata_kuliah &&
                          rec.hari === recommendation.hari &&
                          rec.jam_mulai === recommendation.jam_mulai)
                    )
                );
                setMessage('Rekomendasi ditolak');
            }
        } catch (error) {
            console.error('Error rejecting recommendation:', error);
            setMessage('Error: ' + error.message);
        }
    };

    return (
        <div className="scheduling-dashboard">
            <h2>Penjadwalan Dosen - Sistem Rekomendasi</h2>
            
            {/* Message Display */}
            {message && (
                <div className={`message ${message.includes('berhasil') ? 'success' : 'error'}`}>
                    {message}
                </div>
            )}
            
            {/* Mata Kuliah Selection */}
            <div className="form-group">
                <label>Pilih Mata Kuliah yang Perlu Dijadwalkan:</label>
                <select 
                    value={selectedMataKuliah} 
                    onChange={(e) => {
                        setSelectedMataKuliah(e.target.value);
                        generateRecommendations(e.target.value);
                    }}
                    disabled={loading}
                >
                    <option value="">-- Pilih Mata Kuliah --</option>
                    {mataKuliahList.map(mk => (
                        <option key={mk.id_mata_kuliah} value={mk.id_mata_kuliah}>
                            {mk.nama_mata_kuliah} - {mk.semester} ({mk.jumlah_sks} SKS)
                        </option>
                    ))}
                </select>
            </div>

            {/* Loading Indicator */}
            {loading && <div className="loading">🔄 Generating recommendations...</div>}

            {/* Recommendations Panel */}
            {recommendations.length > 0 && (
                <RecommendationPanel 
                    recommendations={recommendations}
                    onAccept={handleAccept}
                    onReject={handleReject}
                />
            )}

            {/* No Recommendations Message */}
            {recommendations.length === 0 && selectedMataKuliah && !loading && !message && (
                <div className="no-recommendations">
                    ❌ Tidak ada rekomendasi yang tersedia untuk mata kuliah ini.
                    Silakan periksa ketersediaan dosen dan ruangan.
                </div>
            )}
        </div>
    );
};

export default SchedulingDashboard;