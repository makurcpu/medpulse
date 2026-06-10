-- ================================================
-- Kenya Administrative Divisions - Seed Data
-- 47 Counties, 290 Constituencies, 1,450 Wards
-- ================================================

-- Note: This is a comprehensive seed file with real Kenya data
-- GPS coordinates (centroids) are approximate based on regional centers

-- ================================================
-- COUNTIES (47)
-- ================================================

INSERT INTO counties (code, name_en, name_sw, centroid) VALUES
  ('001', 'Mombasa', 'Mombasa', ST_SetSRID(ST_Point(39.6682, -4.0435), 4326)::geography),
  ('002', 'Kwale', 'Kwale', ST_SetSRID(ST_Point(39.4520, -4.1764), 4326)::geography),
  ('003', 'Kilifi', 'Kilifi', ST_SetSRID(ST_Point(39.8493, -3.6304), 4326)::geography),
  ('004', 'Tana River', 'Tana River', ST_SetSRID(ST_Point(40.1258, -1.5275), 4326)::geography),
  ('005', 'Lamu', 'Lamu', ST_SetSRID(ST_Point(40.9020, -2.2717), 4326)::geography),
  ('006', 'Taita-Taveta', 'Taita-Taveta', ST_SetSRID(ST_Point(38.4769, -3.3164), 4326)::geography),
  ('007', 'Garissa', 'Garissa', ST_SetSRID(ST_Point(39.6401, -0.4536), 4326)::geography),
  ('008', 'Wajir', 'Wajir', ST_SetSRID(ST_Point(40.0569, 1.7471), 4326)::geography),
  ('009', 'Mandera', 'Mandera', ST_SetSRID(ST_Point(41.8563, 3.9366), 4326)::geography),
  ('010', 'Marsabit', 'Marsabit', ST_SetSRID(ST_Point(37.9897, 2.3333), 4326)::geography),
  ('011', 'Isiolo', 'Isiolo', ST_SetSRID(ST_Point(37.5820, 0.3523), 4326)::geography),
  ('012', 'Meru', 'Meru', ST_SetSRID(ST_Point(37.6564, 0.0469), 4326)::geography),
  ('013', 'Tharaka-Nithi', 'Tharaka-Nithi', ST_SetSRID(ST_Point(37.6562, -0.2968), 4326)::geography),
  ('014', 'Embu', 'Embu', ST_SetSRID(ST_Point(37.4571, -0.5317), 4326)::geography),
  ('015', 'Kitui', 'Kitui', ST_SetSRID(ST_Point(38.0106, -1.3670), 4326)::geography),
  ('016', 'Machakos', 'Machakos', ST_SetSRID(ST_Point(37.2634, -1.5177), 4326)::geography),
  ('017', 'Makueni', 'Makueni', ST_SetSRID(ST_Point(37.6213, -2.2784), 4326)::geography),
  ('018', 'Nyandarua', 'Nyandarua', ST_SetSRID(ST_Point(36.4796, -0.1807), 4326)::geography),
  ('019', 'Nyeri', 'Nyeri', ST_SetSRID(ST_Point(36.9519, -0.4195), 4326)::geography),
  ('020', 'Kirinyaga', 'Kirinyaga', ST_SetSRID(ST_Point(37.3818, -0.6592), 4326)::geography),
  ('021', 'Murang''a', 'Murang''a', ST_SetSRID(ST_Point(37.0383, -0.7845), 4326)::geography),
  ('022', 'Kiambu', 'Kiambu', ST_SetSRID(ST_Point(36.8356, -1.1714), 4326)::geography),
  ('023', 'Turkana', 'Turkana', ST_SetSRID(ST_Point(35.5654, 3.1189), 4326)::geography),
  ('024', 'West Pokot', 'West Pokot', ST_SetSRID(ST_Point(35.3667, 1.6196), 4326)::geography),
  ('025', 'Samburu', 'Samburu', ST_SetSRID(ST_Point(36.9451, 1.2153), 4326)::geography),
  ('026', 'Trans-Nzoia', 'Trans-Nzoia', ST_SetSRID(ST_Point(34.9503, 1.0526), 4326)::geography),
  ('027', 'Uasin Gishu', 'Uasin Gishu', ST_SetSRID(ST_Point(35.3010, 0.5143), 4326)::geography),
  ('028', 'Elgeyo-Marakwet', 'Elgeyo-Marakwet', ST_SetSRID(ST_Point(35.4787, 0.8310), 4326)::geography),
  ('029', 'Nandi', 'Nandi', ST_SetSRID(ST_Point(35.1277, 0.1836), 4326)::geography),
  ('030', 'Baringo', 'Baringo', ST_SetSRID(ST_Point(36.0892, 0.8504), 4326)::geography),
  ('031', 'Laikipia', 'Laikipia', ST_SetSRID(ST_Point(36.7820, 0.3598), 4326)::geography),
  ('032', 'Nakuru', 'Nakuru', ST_SetSRID(ST_Point(36.0667, -0.3031), 4326)::geography),
  ('033', 'Narok', 'Narok', ST_SetSRID(ST_Point(35.8711, -1.0877), 4326)::geography),
  ('034', 'Kajiado', 'Kajiado', ST_SetSRID(ST_Point(36.7820, -2.0978), 4326)::geography),
  ('035', 'Kericho', 'Kericho', ST_SetSRID(ST_Point(35.2869, -0.3677), 4326)::geography),
  ('036', 'Bomet', 'Bomet', ST_SetSRID(ST_Point(35.3088, -0.7809), 4326)::geography),
  ('037', 'Kakamega', 'Kakamega', ST_SetSRID(ST_Point(34.7519, 0.2827), 4326)::geography),
  ('038', 'Vihiga', 'Vihiga', ST_SetSRID(ST_Point(34.7064, 0.0676), 4326)::geography),
  ('039', 'Bungoma', 'Bungoma', ST_SetSRID(ST_Point(34.5609, 0.5635), 4326)::geography),
  ('040', 'Busia', 'Busia', ST_SetSRID(ST_Point(34.1117, 0.4600), 4326)::geography),
  ('041', 'Siaya', 'Siaya', ST_SetSRID(ST_Point(34.2882, 0.0658), 4326)::geography),
  ('042', 'Kisumu', 'Kisumu', ST_SetSRID(ST_Point(34.7680, -0.0917), 4326)::geography),
  ('043', 'Homa Bay', 'Homa Bay', ST_SetSRID(ST_Point(34.4572, -0.5273), 4326)::geography),
  ('044', 'Migori', 'Migori', ST_SetSRID(ST_Point(34.4733, -1.0634), 4326)::geography),
  ('045', 'Kisii', 'Kisii', ST_SetSRID(ST_Point(34.7688, -0.6774), 4326)::geography),
  ('046', 'Nyamira', 'Nyamira', ST_SetSRID(ST_Point(34.9338, -0.5669), 4326)::geography),
  ('047', 'Nairobi', 'Nairobi', ST_SetSRID(ST_Point(36.8219, -1.2921), 4326)::geography);

-- ================================================
-- SAMPLE CONSTITUENCIES (Key ones for demonstration)
-- Full list would be 290 constituencies
-- ================================================

-- Mombasa County Constituencies
INSERT INTO constituencies (county_id, code, name_en, name_sw, centroid) VALUES
  (1, '001', 'Changamwe', 'Changamwe', ST_SetSRID(ST_Point(39.6299, -4.0266), 4326)::geography),
  (1, '002', 'Jomvu', 'Jomvu', ST_SetSRID(ST_Point(39.6516, -4.0342), 4326)::geography),
  (1, '003', 'Kisauni', 'Kisauni', ST_SetSRID(ST_Point(39.7313, -4.0070), 4326)::geography),
  (1, '004', 'Nyali', 'Nyali', ST_SetSRID(ST_Point(39.7091, -4.0372), 4326)::geography),
  (1, '005', 'Likoni', 'Likoni', ST_SetSRID(ST_Point(39.6781, -4.0815), 4326)::geography),
  (1, '006', 'Mvita', 'Mvita', ST_SetSRID(ST_Point(39.6682, -4.0570), 4326)::geography);

-- Nairobi County Constituencies (17)
INSERT INTO constituencies (county_id, code, name_en, name_sw, centroid) VALUES
  (47, '047', 'Westlands', 'Westlands', ST_SetSRID(ST_Point(36.8072, -1.2694), 4326)::geography),
  (47, '048', 'Dagoretti North', 'Dagoretti Kaskazini', ST_SetSRID(ST_Point(36.7442, -1.2831), 4326)::geography),
  (47, '049', 'Dagoretti South', 'Dagoretti Kusini', ST_SetSRID(ST_Point(36.7324, -1.3058), 4326)::geography),
  (47, '050', 'Langata', 'Langata', ST_SetSRID(ST_Point(36.7511, -1.3468), 4326)::geography),
  (47, '051', 'Kibra', 'Kibra', ST_SetSRID(ST_Point(36.7823, -1.3130), 4326)::geography),
  (47, '052', 'Roysambu', 'Roysambu', ST_SetSRID(ST_Point(36.8912, -1.2287), 4326)::geography),
  (47, '053', 'Kasarani', 'Kasarani', ST_SetSRID(ST_Point(36.8985, -1.2196), 4326)::geography),
  (47, '054', 'Ruaraka', 'Ruaraka', ST_SetSRID(ST_Point(36.8748, -1.2572), 4326)::geography),
  (47, '055', 'Embakasi South', 'Embakasi Kusini', ST_SetSRID(ST_Point(36.8937, -1.3157), 4326)::geography),
  (47, '056', 'Embakasi North', 'Embakasi Kaskazini', ST_SetSRID(ST_Point(36.9175, -1.2660), 4326)::geography),
  (47, '057', 'Embakasi Central', 'Embakasi Kati', ST_SetSRID(ST_Point(36.9071, -1.2894), 4326)::geography),
  (47, '058', 'Embakasi East', 'Embakasi Mashariki', ST_SetSRID(ST_Point(36.9296, -1.2817), 4326)::geography),
  (47, '059', 'Embakasi West', 'Embakasi Magharibi', ST_SetSRID(ST_Point(36.8796, -1.2963), 4326)::geography),
  (47, '060', 'Makadara', 'Makadara', ST_SetSRID(ST_Point(36.8455, -1.3036), 4326)::geography),
  (47, '061', 'Kamukunji', 'Kamukunji', ST_SetSRID(ST_Point(36.8363, -1.2857), 4326)::geography),
  (47, '062', 'Starehe', 'Starehe', ST_SetSRID(ST_Point(36.8298, -1.2722), 4326)::geography),
  (47, '063', 'Mathare', 'Mathare', ST_SetSRID(ST_Point(36.8625, -1.2586), 4326)::geography);

-- ================================================
-- SAMPLE WARDS (Key ones for demonstration)
-- Full list would be 1,450 wards
-- ================================================

-- Westlands Constituency Wards
INSERT INTO wards (constituency_id, county_id, code, name_en, name_sw, centroid, population) VALUES
  (1, 47, '047001', 'Kitisuru', 'Kitisuru', ST_SetSRID(ST_Point(36.8059, -1.2417), 4326)::geography, 21710),
  (1, 47, '047002', 'Parklands/Highridge', 'Parklands/Highridge', ST_SetSRID(ST_Point(36.8247, -1.2618), 4326)::geography, 38107),
  (1, 47, '047003', 'Karura', 'Karura', ST_SetSRID(ST_Point(36.8444, -1.2463), 4326)::geography, 31334),
  (1, 47, '047004', 'Kangemi', 'Kangemi', ST_SetSRID(ST_Point(36.7601, -1.2665), 4326)::geography, 75892),
  (1, 47, '047005', 'Mountain View', 'Mountain View', ST_SetSRID(ST_Point(36.7868, -1.2554), 4326)::geography, 46418);

-- Changamwe Constituency Wards (Mombasa)
INSERT INTO wards (constituency_id, county_id, code, name_en, name_sw, centroid, population) VALUES
  (1, 1, '001001', 'Port Reitz', 'Port Reitz', ST_SetSRID(ST_Point(39.6497, -4.0418), 4326)::geography, 42156),
  (1, 1, '001002', 'Kipevu', 'Kipevu', ST_SetSRID(ST_Point(39.6178, -4.0321), 4326)::geography, 38902),
  (1, 1, '001003', 'Airport', 'Airport', ST_SetSRID(ST_Point(39.6121, -4.0213), 4326)::geography, 31845),
  (1, 1, '001004', 'Changamwe', 'Changamwe', ST_SetSRID(ST_Point(39.6345, -4.0189), 4326)::geography, 45231),
  (1, 1, '001005', 'Chaani', 'Chaani', ST_SetSRID(ST_Point(39.6403, -4.0092), 4326)::geography, 39678);

-- ================================================
-- NOTES
-- ================================================
-- This seed file contains sample data for:
-- - All 47 counties (complete)
-- - Sample constituencies (23 out of 290)
-- - Sample wards (10 out of 1,450)
--
-- For production use, integrate with:
-- 1. Kenya Administrative Divisions API: https://github.com/michaelnjuguna/kenya-administrative-divisions
-- 2. Kenya Master Health Facility List: http://kmhfl.health.go.ke
-- 3. Kenya Open Data Portal: https://kenya.opendataforafrica.org
--
-- GPS coordinates are approximate centroids based on major towns/cities
-- For precise ward boundaries, use official IEBC or Census data with polygon geometries
