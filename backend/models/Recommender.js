const db = require('../config/database');

class SchedulingRecommender {
  
  // Generate rekomendasi untuk mata kuliah tertentu
  async generateRecommendations(mataKuliahId) {
    try {
      // 1. Dapatkan data mata kuliah
      const mataKuliah = await this.getMataKuliah(mataKuliahId);
      if (!mataKuliah) {
        throw new Error('Mata kuliah tidak ditemukan');
      }

      // 2. Cari dosen yang kompeten
      const competentDosen = await this.getCompetentDosen(mataKuliah.requirements);
      
      let allRecommendations = [];

      // 3. Untuk setiap dosen kompeten, generate rekomendasi
      for (const dosen of competentDosen) {
        const dosenRecommendations = await this.generateDosenRecommendations(dosen, mataKuliah);
        allRecommendations = [...allRecommendations, ...dosenRecommendations];
      }

      // 4. Urutkan berdasarkan confidence score dan ambil 5 terbaik
      const sortedRecommendations = allRecommendations
        .sort((a, b) => b.confidence_score - a.confidence_score)
        .slice(0, 5);

      return sortedRecommendations;

    } catch (error) {
      console.error('Error generating recommendations:', error);
      throw error;
    }
  }

  // Generate rekomendasi untuk dosen tertentu
  async generateDosenRecommendations(dosen, mataKuliah) {
    const recommendations = [];
    
    // 1. Dapatkan waktu tersedia dosen
    const availableSlots = await this.getDosenAvailability(dosen.id_dosen);
    
    // 2. Dapatkan ruangan tersedia
    const availableRooms = await this.getAvailableRooms();
    
    // 3. Generate kombinasi
    for (const slot of availableSlots) {
      for (const room of availableRooms) {
        // 4. Cek semua constraints
        const constraintsValid = await this.checkAllConstraints(dosen, mataKuliah, slot, room);
        
        if (constraintsValid) {
          // 5. Hitung confidence score
          const confidenceScore = await this.calculateConfidenceScore(dosen, mataKuliah, slot, room);
          
          // 6. Tambahkan ke rekomendasi
          recommendations.push({
            id_dosen: dosen.id_dosen,
            nama_dosen: dosen.nama_dosen,
            id_mata_kuliah: mataKuliah.id_mata_kuliah,
            nama_mata_kuliah: mataKuliah.nama_mata_kuliah,
            id_ruangan: room.id_ruangan,
            nama_ruangan: room.nama_ruangan,
            hari: slot.hari,
            jam_mulai: slot.jam_mulai,
            jam_selesai: slot.jam_selesai,
            confidence_score: confidenceScore,
            kapasitas_ruangan: room.kapasitas
          });
        }
      }
    }
    
    return recommendations;
  }

  // Cek semua constraints
  async checkAllConstraints(dosen, mataKuliah, waktu, ruangan) {
    const constraints = [
      await this.checkDosenAvailability(dosen.id_dosen, waktu),
      await this.checkRoomAvailability(ruangan.id_ruangan, waktu),
      this.checkDosenCompetency(dosen, mataKuliah),
      await this.checkNoScheduleConflict(dosen.id_dosen, waktu),
      this.checkRoomCapacity(ruangan, mataKuliah)
    ];

    return constraints.every(constraint => constraint === true);
  }

  // Hitung confidence score
  async calculateConfidenceScore(dosen, mataKuliah, waktu, ruangan) {
    let score = 0.0;

    // Dosen kompetensi match +0.4
    if (this.checkDosenCompetency(dosen, mataKuliah)) {
      score += 0.4;
    }

    // Waktu preferred +0.3
    if (await this.isPreferredTime(dosen.id_dosen, waktu)) {
      score += 0.3;
    }

    // Ruangan sesuai +0.2
    if (this.isSuitableRoom(ruangan, mataKuliah)) {
      score += 0.2;
    }

    // Beban mengajar seimbang +0.1
    if (await this.checkTeachingLoad(dosen.id_dosen)) {
      score += 0.1;
    }

    return score;
  }

  // ========== HELPER METHODS ==========

  async getMataKuliah(mataKuliahId) {
    const result = await db.query(
      'SELECT * FROM mata_kuliah WHERE id_mata_kuliah = $1',
      [mataKuliahId]
    );
    return result.rows[0];
  }

  async getCompetentDosen(requirements) {
    const requirementPattern = `%${requirements.split(',')[0]}%`;
    const result = await db.query(
      `SELECT * FROM dosen 
       WHERE status_aktif = true 
       AND kompetensi ILIKE $1`,
      [requirementPattern]
    );
    return result.rows;
  }

  async getDosenAvailability(dosenId) {
    const result = await db.query(
      'SELECT * FROM ketersediaan_dosen WHERE id_dosen = $1',
      [dosenId]
    );
    return result.rows;
  }

  async getAvailableRooms() {
    const result = await db.query(
      'SELECT * FROM ruangan WHERE status_ketersediaan = true'
    );
    return result.rows;
  }

  async checkDosenAvailability(dosenId, waktu) {
    const result = await db.query(
      `SELECT COUNT(*) as count FROM ketersediaan_dosen 
       WHERE id_dosen = $1 
       AND hari = $2 
       AND jam_mulai <= $3 
       AND jam_selesai >= $4`,
      [dosenId, waktu.hari, waktu.jam_mulai, waktu.jam_selesai]
    );
    return parseInt(result.rows[0].count) > 0;
  }

  async checkRoomAvailability(ruanganId, waktu) {
    const result = await db.query(
      `SELECT COUNT(*) as count FROM jadwal_kuliah 
       WHERE id_ruangan = $1 
       AND hari = $2 
       AND status = 'terjadwal'
       AND (
         (jam_mulai BETWEEN $3 AND $4) 
         OR (jam_selesai BETWEEN $3 AND $4)
         OR ($3 BETWEEN jam_mulai AND jam_selesai)
         OR ($4 BETWEEN jam_mulai AND jam_selesai)
       )`,
      [ruanganId, waktu.hari, waktu.jam_mulai, waktu.jam_selesai]
    );
    return parseInt(result.rows[0].count) === 0;
  }

  checkDosenCompetency(dosen, mataKuliah) {
    const dosenKompetensi = dosen.kompetensi.split(',');
    const mkRequirements = mataKuliah.requirements.split(',');
    
    return mkRequirements.some(req => 
      dosenKompetensi.some(comp => 
        comp.trim().toLowerCase().includes(req.trim().toLowerCase())
      )
    );
  }

  async checkNoScheduleConflict(dosenId, waktu) {
    const result = await db.query(
      `SELECT COUNT(*) as count FROM jadwal_kuliah 
       WHERE id_dosen = $1 
       AND hari = $2 
       AND status = 'terjadwal'
       AND (
         (jam_mulai BETWEEN $3 AND $4) 
         OR (jam_selesai BETWEEN $3 AND $4)
         OR ($3 BETWEEN jam_mulai AND jam_selesai)
         OR ($4 BETWEEN jam_mulai AND jam_selesai)
       )`,
      [dosenId, waktu.hari, waktu.jam_mulai, waktu.jam_selesai]
    );
    return parseInt(result.rows[0].count) === 0;
  }

  checkRoomCapacity(ruangan, mataKuliah) {
    const estimatedCapacity = mataKuliah.jumlah_sks * 15;
    return ruangan.kapasitas >= estimatedCapacity;
  }

  async isPreferredTime(dosenId, waktu) {
    // Logic sederhana - bisa dikembangkan dengan preferensi dosen
    const preferredHours = ['14:40:00', '16:20:00'];
    return preferredHours.includes(waktu.jam_mulai);
  }

  isSuitableRoom(ruangan, mataKuliah) {
    if (mataKuliah.nama_mata_kuliah.includes('Lab') && !ruangan.fasilitas.includes('Lab')) {
      return false;
    }
    return true;
  }

  async checkTeachingLoad(dosenId) {
    const result = await db.query(
      `SELECT COUNT(*) as total_jadwal FROM jadwal_kuliah 
       WHERE id_dosen = $1 
       AND status = 'terjadwal'`,
      [dosenId]
    );
    return parseInt(result.rows[0].total_jadwal) < 5;
  }
}

module.exports = SchedulingRecommender;