-- SMK ADVENTURE V1.0 — Seed Data Awal
PRAGMA foreign_keys = ON;

-- 1. Departments (3 Jurusan)
INSERT OR IGNORE INTO departments (id, code, slug, name, world_name, accent_color, description, image_url, is_active) VALUES
('dept-dpib', 'DPIB', 'dpib', 'Desain Pemodelan dan Informasi Bangunan', 'YOUNG ARCHITECT', '#06b6d4', 'Rancang bangunan masa depan dengan teknologi BIM, CAD 2D/3D, desain arsitektur, dan estimasi konstruksi modern.', 'dpib', 1),
('dept-titl', 'TITL', 'titl', 'Teknik Instalasi Tenaga Listrik', 'ELECTRIC MASTER', '#f59e0b', 'Kuasai instalasi penerangan, panel kontrol industri, otomasi PLC, dan keselamatan ketenagalistrikan berstandar PUIL.', 'titl', 1),
('dept-tp', 'TP', 'tp', 'Teknik Pemesinan', 'YOUNG ENGINEER', '#a855f7', 'Ciptakan komponen presisi tinggi menggunakan mesin bubut, frais, gerinda, alat ukur mikrometer, hingga CNC modern.', 'tp', 1);

-- 2. Games (9 Mini Games — 3 per jurusan, mencakup Quiz, Picture Guess, Puzzle, Matching)
INSERT OR IGNORE INTO games (id, department_id, title, game_type, description, difficulty, xp_reward, point_reward, is_active) VALUES
-- DPIB
('game-dpib-quiz', 'dept-dpib', 'Kuis Material & Desain Bangunan', 'quiz', 'Uji pengetahuanmu tentang material konstruksi, struktur bangunan, dan prinsip arsitektur modern.', 'easy', 20, 15, 1),
('game-dpib-pic', 'dept-dpib', 'Tebak Simbol Gambar Teknik', 'picture_guess', 'Kenali simbol arsitektur dan bentuk struktur bangunan dari ilustrasi teknis!', 'normal', 25, 15, 1),
('game-dpib-puzzle', 'dept-dpib', 'Susun Zonasi Denah Rumah', 'puzzle', 'Urutkan alur zonasi ruang rumah tinggal dari area publik hingga area servis dengan benar.', 'normal', 30, 20, 1),
-- TITL
('game-titl-quiz', 'dept-titl', 'Kuis Keselamatan & Instalasi Listrik', 'quiz', 'Pelajari standar keselamatan listrik (K3), fungsi pengaman, dan dasar instalasi rumah yang aman.', 'easy', 20, 15, 1),
('game-titl-match', 'dept-titl', 'Cocokkan Komponen & Alat Ukur Listrik', 'matching', 'Pasangkan komponen instalasi dan alat ukur listrik dengan fungsinya yang tepat.', 'normal', 25, 15, 1),
('game-titl-puzzle', 'dept-titl', 'Susun Alur Rangkaian Listrik Rumah', 'puzzle', 'Urutkan jalur aliran listrik rumah dari sumber PLN sampai menyalakan lampu secara aman.', 'normal', 30, 20, 1),
-- TP
('game-tp-quiz', 'dept-tp', 'Kuis K3 Bengkel & Proses Pemesinan', 'quiz', 'Kenali aturan keselamatan bengkel, APD wajib, dan dasar-dasar proses manufaktur.', 'easy', 20, 15, 1),
('game-tp-pic', 'dept-tp', 'Tebak Mesin & Alat Ukur Presisi', 'picture_guess', 'Identifikasi mesin perkakas dan alat ukur presisi yang digunakan di bengkel Teknik Pemesinan.', 'normal', 25, 15, 1),
('game-tp-match', 'dept-tp', 'Cocokkan Komponen Mesin Bubut', 'matching', 'Pasangkan bagian utama mesin bubut dan alat potong dengan fungsinya.', 'normal', 30, 20, 1);

-- 3. Questions — DPIB Quiz
INSERT OR IGNORE INTO questions (id, game_id, question_text, image_url, options, correct_answer, explanation, difficulty, sort_order) VALUES
('q-dpib-1', 'game-dpib-quiz', 'Perangkat lunak apa yang paling populer digunakan siswa DPIB untuk membuat gambar kerja 2D/3D dan pemodelan BIM?', NULL, '["AutoCAD & Revit","Adobe Audition","CorelDraw Audio","Microsoft Access"]', 'AutoCAD & Revit', 'AutoCAD digunakan untuk gambar teknik 2D/3D, sedangkan Revit untuk Building Information Modeling (BIM).', 'easy', 1),
('q-dpib-2', 'game-dpib-quiz', 'Campuran utama pembentuk beton bertulang yang kuat menahan gaya tekan dan tarik adalah...', NULL, '["Semen, pasir, kerikil, air, dan tulangan baja","Kayu, paku, dan cat tembok","Kaca, aluminium, dan silikon","Bata ringan dan lem kayu"]', 'Semen, pasir, kerikil, air, dan tulangan baja', 'Beton kuat menahan tekan, sedangkan tulangan baja kuat menahan gaya tarik.', 'easy', 2),
('q-dpib-3', 'game-dpib-quiz', 'Skala 1:100 pada gambar denah rumah berarti 1 cm pada kertas gambar mewakili jarak sebenarnya sebesar...', NULL, '["100 cm (1 meter)","10 cm","10 meter","100 meter"]', '100 cm (1 meter)', 'Skala 1:100 artinya 1 satuan pada gambar sama dengan 100 satuan di lapangan (1 cm = 100 cm = 1 m).', 'normal', 3),
('q-dpib-4', 'game-dpib-quiz', 'Bagian struktur bangunan yang berfungsi meneruskan seluruh beban bangunan ke tanah keras disebut...', NULL, '["Pondasi","Plafon","Lisplang","Kusen"]', 'Pondasi', 'Pondasi adalah elemen struktur paling bawah yang menopang dan menyalurkan beban bangunan ke tanah.', 'easy', 4);

-- Questions — DPIB Picture Guess (image_url maps to built-in technical SVG badges)
INSERT OR IGNORE INTO questions (id, game_id, question_text, image_url, options, correct_answer, explanation, difficulty, sort_order) VALUES
('q-dpib-pic-1', 'game-dpib-pic', 'Perhatikan simbol gambar denah arsitektur berikut (garis lengkung 90° dengan daun garis lurus). Simbol apakah ini?', 'svg:door-swing', '["Pintu Ayun (Swing Door)","Jendela Geser","Tangga Putar","Kolom Beton"]', 'Pintu Ayun (Swing Door)', 'Garis lurus menunjukkan daun pintu dan busur 90° menunjukkan arah bukaan pintu pada denah.', 'easy', 1),
('q-dpib-pic-2', 'game-dpib-pic', 'Perhatikan gambar potongan atap berbentuk segitiga dengan dua sisi miring simetris. Bentuk atap apakah ini?', 'svg:gable-roof', '["Atap Pelana","Atap Datar","Atap Kubah","Atap Gergaji"]', 'Atap Pelana', 'Atap pelana memiliki dua bidang miring yang bertemu di bubungan atas, cocok untuk iklim tropis Indonesia.', 'easy', 2),
('q-dpib-pic-3', 'game-dpib-pic', 'Simbol arah panah dengan huruf "U" atau "N" pada sudut gambar siteplan berfungsi untuk menunjukkan...', 'svg:north-arrow', '["Arah Mata Angin (Utara)","Arah Aliran Air","Tinggi Bangunan","Lebar Jalan"]', 'Arah Mata Angin (Utara)', 'Arah utara penting agar arsitek dapat mengatur pencahayaan matahari dan ventilasi bangunan.', 'normal', 3);

-- Questions — DPIB Puzzle (Susun Urutan Zonasi Denah)
INSERT OR IGNORE INTO questions (id, game_id, question_text, image_url, options, correct_answer, explanation, difficulty, sort_order) VALUES
('q-dpib-puz-1', 'game-dpib-puzzle', 'Susun urutan zonasi ruang rumah tinggal yang ideal dari bagian paling depan (Publik) menuju bagian belakang (Servis):', NULL, '["Teras Depan","Ruang Tamu","Ruang Keluarga","Dapur & Area Cuci"]', '["Teras Depan","Ruang Tamu","Ruang Keluarga","Dapur & Area Cuci"]', 'Zonasi denah yang baik mengalir dari area publik (Teras, Ruang Tamu) -> semi-privat (Ruang Keluarga) -> servis (Dapur).', 'normal', 1);

-- Questions — TITL Quiz (Teknis & Aman K3)
INSERT OR IGNORE INTO questions (id, game_id, question_text, image_url, options, correct_answer, explanation, difficulty, sort_order) VALUES
('q-titl-1', 'game-titl-quiz', 'Apa fungsi utama MCB (Miniature Circuit Breaker) pada panel listrik rumah?', NULL, '["Memutus arus otomatis saat beban lebih atau korsleting","Menaikkan tagihan listrik","Mengubah arus DC menjadi suara","Menyimpan cadangan listrik seperti baterai"]', 'Memutus arus otomatis saat beban lebih atau korsleting', 'MCB melindungi instalasi dari bahaya korsleting (hubung singkat) dan kelebihan beban (overload).', 'easy', 1),
('q-titl-2', 'game-titl-quiz', 'Menurut standar PUIL, warna kabel yang digunakan khusus untuk penghantar pembumian (Grounding / PE) adalah...', NULL, '["Kuning strip Hijau","Merah polos","Biru muda","Hitam pekat"]', 'Kuning strip Hijau', 'Kabel kuning-hijau adalah standar internasional & PUIL untuk grounding demi keselamatan manusia.', 'normal', 2),
('q-titl-3', 'game-titl-quiz', 'Tindakan keselamatan listrik paling tepat jika melihat stopkontak berbau hangus atau mengeluarkan percikan api adalah...', NULL, '["Matikan MCB utama dan lapor teknisi/orang dewasa","Siram langsung dengan air","Cabut dengan tangan basah","Biarkan saja sampai berhenti"]', 'Matikan MCB utama dan lapor teknisi/orang dewasa', 'Jangan pernah menyiram listrik dengan air! Putus sumber daya dari MCB utama dan hubungi ahli.', 'easy', 3),
('q-titl-4', 'game-titl-quiz', 'Alat ukur yang dapat mengukur tegangan (Volt), arus (Ampere), dan hambatan (Ohm) dalam satu perangkat disebut...', NULL, '["Multimeter (AVO Meter)","Jangka Sorong","Barometer","Waterpass"]', 'Multimeter (AVO Meter)', 'Multimeter (Ampere-Volt-Ohm Meter) adalah alat ukur utama di jurusan TITL.', 'easy', 4);

-- Questions — TITL Matching
INSERT OR IGNORE INTO questions (id, game_id, question_text, image_url, options, correct_answer, explanation, difficulty, sort_order) VALUES
('q-titl-match-1', 'game-titl-match', 'Cocokkan setiap komponen/alat listrik dengan fungsi utamanya:', NULL, '{"left":["MCB","ELCB / RCCB","Multimeter","Saklar Tunggal"],"right":["Memutus arus saat korsleting","Melindungi manusia dari sengatan bocor arus","Mengukur tegangan & hambatan","Menghubung & memutus arus ke lampu"]}', '{"MCB":"Memutus arus saat korsleting","ELCB / RCCB":"Melindungi manusia dari sengatan bocor arus","Multimeter":"Mengukur tegangan & hambatan","Saklar Tunggal":"Menghubung & memutus arus ke lampu"}', 'Pemahaman fungsi tiap komponen adalah dasar penting sebelum merancang instalasi listrik yang aman.', 'normal', 1);

-- Questions — TITL Puzzle (Susun Alur Rangkaian)
INSERT OR IGNORE INTO questions (id, game_id, question_text, image_url, options, correct_answer, explanation, difficulty, sort_order) VALUES
('q-titl-puz-1', 'game-titl-puzzle', 'Susun urutan alur distribusi listrik rumah yang benar dan aman dari sumber PLN menuju lampu penerangan:', NULL, '["KWh Meter PLN","MCB Utama (PHB)","Saklar Dinding","Lampu Penerangan"]', '["KWh Meter PLN","MCB Utama (PHB)","Saklar Dinding","Lampu Penerangan"]', 'Listrik masuk melalui KWh Meter PLN, diamankan oleh MCB di PHB, dikendalikan oleh Saklar, lalu menuju Lampu.', 'normal', 1);

-- Questions — TP Quiz
INSERT OR IGNORE INTO questions (id, game_id, question_text, image_url, options, correct_answer, explanation, difficulty, sort_order) VALUES
('q-tp-1', 'game-tp-quiz', 'Alat Pelindung Diri (APD) yang WAJIB dipakai untuk melindungi mata dari serpihan tatal logam saat berada di bengkel pemesinan adalah...', NULL, '["Kacamata Safety (Safety Glasses)","Topi santai","Headphone musik","Sandal jepit"]', 'Kacamata Safety (Safety Glasses)', 'Kacamata safety melindungi mata dari lontaran geram/tatal logam panas saat proses pemesinan.', 'easy', 1),
('q-tp-2', 'game-tp-quiz', 'Mesin perkakas yang bekerja dengan memutar benda kerja silindris lalu menyayatnya dengan pahat disebut...', NULL, '["Mesin Bubut (Lathe)","Mesin Jahit","Mesin Fotokopi","Mesin Pres Kertas"]', 'Mesin Bubut (Lathe)', 'Mesin bubut membentuk benda kerja silindris seperti poros, baut, dan bushing.', 'easy', 2),
('q-tp-3', 'game-tp-quiz', 'Kepanjangan dari CNC pada mesin manufaktur modern di jurusan Teknik Pemesinan adalah...', NULL, '["Computer Numerical Control","Central Network Cable","Creative Nano Center","Circuit Noise Controller"]', 'Computer Numerical Control', 'Mesin CNC dikendalikan program komputer (G-Code) untuk menghasilkan komponen super presisi.', 'normal', 3),
('q-tp-4', 'game-tp-quiz', 'Alat ukur presisi di bengkel pemesinan yang mampu mengukur ketebalan hingga ketelitian 0,01 mm adalah...', NULL, '["Mikrometer Sekrup","Penggaris Plastik","Meteran Kain","Timbangan Dapur"]', 'Mikrometer Sekrup', 'Mikrometer sekrup dipakai untuk mengukur dimensi kecil dengan akurasi sangat tinggi (0,01 mm).', 'normal', 4);

-- Questions — TP Picture Guess
INSERT OR IGNORE INTO questions (id, game_id, question_text, image_url, options, correct_answer, explanation, difficulty, sort_order) VALUES
('q-tp-pic-1', 'game-tp-pic', 'Perhatikan ilustrasi alat ukur dengan rahang ukur luar, rahang ukur dalam, dan skala nonius berikut. Alat apakah ini?', 'svg:vernier-caliper', '["Jangka Sorong (Vernier Caliper)","Kunci Inggris","Tang Kombinasi","Obeng Plus"]', 'Jangka Sorong (Vernier Caliper)', 'Jangka sorong mengukur diameter luar, diameter dalam, dan kedalaman benda kerja dengan teliti.', 'easy', 1),
('q-tp-pic-2', 'game-tp-pic', 'Perhatikan simbol komponen mekanik bergerigi melingkar yang berfungsi meneruskan putaran dan torsi berikut:', 'svg:spur-gear', '["Roda Gigi (Gear)","Baut Pengikat","Pegas Spiral","Katup Udara"]', 'Roda Gigi (Gear)', 'Roda gigi sering dibuat menggunakan mesin frais (milling) di bengkel Teknik Pemesinan.', 'easy', 2),
('q-tp-pic-3', 'game-tp-pic', 'Perhatikan ilustrasi kacamata pelindung transparan dengan pelindung samping berikut. Apa fungsinya di bengkel TP?', 'svg:safety-goggles', '["Melindungi mata dari serpihan logam (geram)","Mengukur suhu logam","Memotong plat besi","Menjepit benda kerja"]', 'Melindungi mata dari serpihan logam (geram)', 'Keselamatan kerja (K3) selalu menjadi prioritas utama sebelum mengoperasikan mesin perkakas.', 'easy', 3);

-- Questions — TP Matching
INSERT OR IGNORE INTO questions (id, game_id, question_text, image_url, options, correct_answer, explanation, difficulty, sort_order) VALUES
('q-tp-match-1', 'game-tp-match', 'Cocokkan komponen mesin & alat ukur Teknik Pemesinan berikut dengan fungsinya:', NULL, '{"left":["Chuck (Cekam)","Pahat Bubut","Mikrometer","Mesin Frais (Milling)"],"right":["Menjepit & memutar benda kerja silindris","Menyayat permukaan benda kerja logam","Mengukur ketebalan hingga 0,01 mm","Membuat bidang rata, alur, & roda gigi"]}', '{"Chuck (Cekam)":"Menjepit & memutar benda kerja silindris","Pahat Bubut":"Menyayat permukaan benda kerja logam","Mikrometer":"Mengukur ketebalan hingga 0,01 mm","Mesin Frais (Milling)":"Membuat bidang rata, alur, & roda gigi"}', 'Mengenal fungsi komponen mesin membuat proses pemesinan lebih aman dan presisi.', 'normal', 1);

-- 4. Achievements (7 Badges)
INSERT OR IGNORE INTO achievements (id, code, name, description, icon_url, condition_type, condition_value) VALUES
('ach-first', 'first_explorer', 'First Explorer', 'Berhasil menyelesaikan tantangan game pertamamu di SMK Adventure!', 'rocket', 'games_completed', 1),
('ach-dpib', 'young_architect', 'Young Architect', 'Menaklukkan tantangan di dunia DPIB (Arsitektur & Bangunan).', 'building', 'dept_dpib_completed', 1),
('ach-titl', 'electric_master', 'Electric Master', 'Menaklukkan tantangan di dunia TITL (Instalasi Tenaga Listrik).', 'zap', 'dept_titl_completed', 1),
('ach-tp', 'young_engineer', 'Young Engineer', 'Menaklukkan tantangan di dunia TP (Teknik Pemesinan).', 'cog', 'dept_tp_completed', 1),
('ach-quiz', 'quiz_champion', 'Quiz Champion', 'Meraih skor sempurna 100% pada sebuah mini game!', 'crown', 'perfect_score', 1),
('ach-master', 'master_explorer', 'Master Explorer', 'Menjelajahi dan menyelesaikan tantangan di ketiga jurusan (DPIB, TITL, TP)!', 'compass', 'all_departments', 3),
('ach-grand', 'grand_adventurer', 'Grand Adventurer', 'Mengumpulkan minimal 250 XP selama petualangan!', 'trophy', 'total_xp', 250);

-- 5. Event Missions (6 Misi)
INSERT OR IGNORE INTO missions (id, code, title, description, mission_type, target_value, xp_reward, point_reward, grants_spin, is_active) VALUES
('mis-play-1', 'play_1_game', 'Langkah Pertama', 'Selesaikan 1 mini game di jurusan mana saja.', 'games_completed', 1, 20, 15, 1, 1),
('mis-dpib', 'visit_dpib', 'Jelajah Dunia DPIB', 'Selesaikan 1 tantangan di Dunia Young Architect (DPIB).', 'dept_dpib', 1, 25, 15, 0, 1),
('mis-titl', 'visit_titl', 'Jelajah Dunia TITL', 'Selesaikan 1 tantangan di Dunia Electric Master (TITL).', 'dept_titl', 1, 25, 15, 0, 1),
('mis-tp', 'visit_tp', 'Jelajah Dunia TP', 'Selesaikan 1 tantangan di Dunia Young Engineer (TP).', 'dept_tp', 1, 25, 15, 0, 1),
('mis-play-3', 'play_3_games', 'Penantang Sejati', 'Selesaikan total 3 mini game berbeda.', 'games_completed', 3, 50, 30, 1, 1),
('mis-all-3', 'conquer_all_depts', 'Penakluk 3 Jurusan', 'Selesaikan minimal 1 game di DPIB, TITL, dan TP!', 'all_departments', 3, 100, 50, 1, 1);

-- 6. Rewards (5 Hadiah Event)
INSERT OR IGNORE INTO rewards (id, name, description, image_url, point_cost, stock, spin_weight, reward_type, is_active) VALUES
('rew-stiker', 'Stiker Hologram SMK Adventure', 'Paket stiker vinyl futuristik bertema DPIB, TITL, dan TP.', 'sticker', 20, 100, 40, 'both', 1),
('rew-pulpen', 'Pulpen Neon Futuristic', 'Pulpen gel eksklusif edisi SMK Adventure 2026.', 'pen', 40, 60, 30, 'both', 1),
('rew-ganci', 'Gantungan Kunci Akrilik', 'Gantungan kunci akrilik keren bergambar maskot jurusan.', 'keychain', 60, 40, 18, 'both', 1),
('rew-notebook', 'Notebook Eksklusif SMK', 'Buku catatan hardcover untuk calon arsitek & engineer muda.', 'notebook', 100, 20, 9, 'both', 1),
('rew-grand', 'Hadiah Utama: Tumbler Cyber', 'Tumbler stainless eksklusif edisi terbatas Event 14 Desember 2026!', 'trophy', 180, 5, 3, 'both', 1);

-- 7. App Settings (Profil Sekolah, Info PPDB, Konfigurasi Game)
INSERT OR IGNORE INTO app_settings (key, value) VALUES
('school_profile', '{"schoolName":"SMK Teknologi Nusantara","tagline":"Unggul dalam Teknologi, Kreatif dalam Karya, Siap Kerja & Kuliah","npsn":"20260141","address":"Jl. Pendidikan Teknologi No. 14, Kota Nusantara","phone":"(021) 555-0142","whatsapp":"0812-3456-7890","instagram":"@smkteknologinusantara","website":"https://smk-adventure.pages.dev","vision":"Menjadi SMK rujukan berstandar industri yang melahirkan lulusan berkarakter, kompeten di bidang konstruksi, ketenagalistrikan, dan manufaktur presisi.","missions":["Menyelenggarakan pembelajaran berbasis proyek nyata dan teknologi industri 4.0.","Membangun karakter disiplin, keselamatan kerja (K3), dan jiwa wirausaha.","Menjalin kemitraan aktif dengan dunia usaha dan dunia industri (DUDI)."],"facilities":["Studio Desain CAD & BIM 3D (DPIB)","Laboratorium Instalasi Listrik & PLC (TITL)","Bengkel Mesin Bubut, Frais & CNC (TP)","Perpustakaan Digital & Creative Hub","Area Olahraga & Masjid Sekolah"],"achievements":["Juara 1 LKS Bidang CAD Building tingkat Provinsi","Juara 2 LKS Instalasi Listrik Industri","Mitra Resmi 25+ Perusahaan Industri Nasional"],"ppdbInfo":{"period":"Gelombang 1: Januari – Maret 2027 | Gelombang 2: April – Juni 2027","requirements":["Lulusan SMP/MTs sederajat","Fotokopi Rapor Semester 1–5","Fotokopi Akta Kelahiran & Kartu Keluarga","Pas Foto 3x4 (2 lembar)"],"contactNote":"Kunjungi stand PPDB kami hari ini untuk konsultasi jurusan gratis dan souvenir menarik!"}}'),
('game_config', '{"xpPerCorrect":10,"pointsPerCorrect":10,"leaderboardLocked":false,"eventDate":"14 Desember 2026","eventTitle":"SMK ADVENTURE EXPO 2026"}');
