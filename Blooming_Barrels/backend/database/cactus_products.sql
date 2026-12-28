-- Ten cacti for the shop, with their pictures in the site's public/images/products folder.
-- Safe to run more than once. Prices and stock are SAMPLES: change them to your own before you sell.
-- mysql --default-character-set=utf8mb4 -u root blooming_barrels < cactus_products.sql

INSERT INTO categories (name, description, is_active)
SELECT 'Cacti & Succulents', 'Potted cacti and other low-water plants', 1 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Cacti & Succulents');
SET @cacti = (SELECT id FROM categories WHERE name = 'Cacti & Succulents' LIMIT 1);

INSERT INTO products (name, sku, description, price, category_id, stock_quantity, image_url, specifications, is_active) VALUES
('Barrel cactus', 'CAC-01', 'A round, deeply ribbed cactus crowned with golden spines. It grows slowly and keeps its shape for years.', 2200.00, @cacti, 20, '/images/products/barrel-cactus.webp',
 '{"light":"Full sun","water":"Every 2 to 3 weeks in warm months","handling":"Stiff spines, so wear gloves","pot":"Cream stoneware"}', 1),
('Bunny ears cactus', 'CAC-02', 'Flat green pads that sprout in pairs, dotted all over with pale tufts. New pads appear from the tips of the old ones.', 1800.00, @cacti, 20, '/images/products/bunny-ears-cactus.webp',
 '{"light":"Full sun","water":"Every 2 to 3 weeks in warm months","handling":"The soft-looking tufts are barbed hairs, so wear gloves","pot":"Terracotta"}', 1),
('Columnar cactus', 'CAC-03', 'A cluster of upright ribbed stems of different heights. It gives a narrow shelf or a bare corner some height.', 2400.00, @cacti, 20, '/images/products/columnar-cactus.webp',
 '{"light":"Full sun","water":"Every 2 to 3 weeks in warm months","handling":"Short spines, so handle by the pot","pot":"Plain white"}', 1),
('Red moon cactus', 'CAC-04', 'A bright red globe grafted onto a green cactus. The red part cannot feed itself, so the green stem below does the work.', 1500.00, @cacti, 20, '/images/products/red-moon-cactus.webp',
 '{"light":"Bright, indirect","water":"Every 2 weeks in warm months","handling":"Short spines, so handle by the pot","pot":"Ribbed white"}', 1),
('Zebra haworthia', 'CAC-05', 'Pointed dark leaves with raised white bands. It is a succulent with no spines, and it copes with less light than a cactus.', 1500.00, @cacti, 20, '/images/products/zebra-haworthia.webp',
 '{"light":"Bright, indirect","water":"Every 2 weeks in warm months","handling":"No spines","pot":"Matte grey"}', 1),
('Flowering mammillaria', 'CAC-06', 'A globe wrapped in fine white hair, with small pink flowers that open around the crown.', 1900.00, @cacti, 20, '/images/products/flowering-mammillaria.webp',
 '{"light":"Full sun","water":"Every 2 to 3 weeks in warm months","handling":"Spines sit under the hair, so handle by the pot","pot":"Ribbed cream"}', 1),
('Cluster cactus', 'CAC-07', 'One large globe with a ring of young ones around its base. The offsets can be lifted off and potted on their own.', 2100.00, @cacti, 20, '/images/products/cluster-cactus.webp',
 '{"light":"Full sun","water":"Every 2 to 3 weeks in warm months","handling":"Short stiff spines, so wear gloves","pot":"Speckled cream"}', 1),
('Yellow moon cactus', 'CAC-08', 'The yellow form of the grafted moon cactus: a sunny globe on a sturdy green stem.', 1500.00, @cacti, 20, '/images/products/yellow-moon-cactus.webp',
 '{"light":"Bright, indirect","water":"Every 2 weeks in warm months","handling":"Short spines, so handle by the pot","pot":"Pale matte"}', 1),
('Red-spined cactus', 'CAC-09', 'A ribbed green cactus armed with long red spines. Low sun from the side makes them glow.', 2500.00, @cacti, 20, '/images/products/red-spined-cactus.webp',
 '{"light":"Full sun","water":"Every 2 to 3 weeks in warm months","handling":"Long stiff spines, so wear gloves","pot":"Textured grey"}', 1),
('Fuzzy cactus', 'CAC-10', 'Several short stems covered in fine white spines that look like down. It fills out into a small clump.', 2000.00, @cacti, 20, '/images/products/fuzzy-cactus.webp',
 '{"light":"Full sun","water":"Every 2 to 3 weeks in warm months","handling":"The white fuzz is spines, so handle by the pot","pot":"Speckled, with a bare clay base"}', 1)
ON DUPLICATE KEY UPDATE sku = VALUES(sku);

-- The first five products carried pictures of plants that were not the product. The shop shows an icon for them
-- until they have photos of their own. The picture files themselves are kept.
UPDATE products SET image_url = NULL
WHERE (id, image_url) IN ((1, '/uploads/a.jpeg'), (2, '/uploads/b.jpeg'), (3, '/uploads/e.jpeg'), (4, '/uploads/c.jpeg'), (6, '/uploads/d.jpeg'));
DELETE FROM product_images WHERE product_id = 3 AND image_url IN ('/images/Gb.png', '/images/Suc.png', '/images/Suc2.png');
