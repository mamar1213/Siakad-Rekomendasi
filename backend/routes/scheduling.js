const express = require('express');
const router = express.Router();
const SchedulingRecommender = require('../models/Recommender');
const db = require('../config/database');

// GET rekomendasi jadwal untuk mata kuliah
router.get('/recommendations/:mataKuliahId', async (req, res) => {
  try {
    const { mataKuliahId } = req.params;
    
    const recommender = new SchedulingRecommender();
    const recommendations = await recommender.generateRecommendations(mataKuliahId);
    
    res.json({
      success: true,
      data: recommendations,
      count: recommendations.length
    });
    
  } catch (error) {
    console.error('Error in recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating recommendations: ' + error.message
    });
  }
});

// GET semua mata kuliah yang perlu dijadwalkan
router.get('/mata-kuliah/pending', async (req, res) => {
  try {
    const query = `
      SELECT mk.* 
      FROM mata_kuliah mk
      WHERE mk.status_aktif = true
      AND NOT EXISTS (
        SELECT 1 FROM jadwal_kuliah jk 
        WHERE jk.id_mata_kuliah = mk.id_mata_kuliah 
        AND jk.status = 'terjadwal'
      )
    `;
    
    const result = await db.query(query);
    
    res.json({
      success: true,
      data: result.rows
    });
    
  } catch (error) {
    console.error('Error fetching pending mata kuliah:', error);
    res.status(500).json({
      success: false,
      message: 'Database error'
    });
  }
});

// POST terima rekomendasi
router.post('/recommendations/accept', async (req, res) => {
  try {
    const { recommendation } = req.body;
    
    // 1. Simpan ke tabel jadwal_kuliah
    const insertQuery = `
      INSERT INTO jadwal_kuliah 
      (id_dosen, id_mata_kuliah, id_ruangan, hari, jam_mulai, jam_selesai, status) 
      VALUES ($1, $2, $3, $4, $5, $6, 'terjadwal')
      RETURNING id_jadwal
    `;
    
    const params = [
      recommendation.id_dosen,
      recommendation.id_mata_kuliah,
      recommendation.id_ruangan,
      recommendation.hari,
      recommendation.jam_mulai,
      recommendation.jam_selesai
    ];
    
    const result = await db.query(insertQuery, params);
    
    res.json({
      success: true,
      message: 'Jadwal berhasil disimpan!',
      id_jadwal: result.rows[0].id_jadwal
    });
    
  } catch (error) {
    console.error('Error accepting recommendation:', error);
    res.status(500).json({
      success: false,
      message: 'Error accepting recommendation: ' + error.message
    });
  }
});

// POST tolak rekomendasi
router.post('/recommendations/reject', async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Rekomendasi ditolak'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error rejecting recommendation'
    });
  }
});

module.exports = router;