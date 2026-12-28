-- Nine garden designs for the Garden design page. Run after missing_tables.sql.
-- A design is skipped when one with the same title is already there, so this is safe to run again.
-- size_label, budget_label and diy_pdf are left empty: fill them in when the shop has real figures.
-- The photos are in blooming-barrel-frontend/public/images/layouts, each with a smaller "-small" copy for phones.
-- Usage: mysql -u root blooming_barrels < database/sample_design_templates.sql

INSERT INTO `design_templates` (`title`, `description`, `style`, `sunlight`, `cover_image`)
SELECT s.title, s.description, s.style, s.sunlight, CONCAT('/images/layouts/', s.photo, '.webp')
FROM (
  SELECT 1 AS sort_order,
         'Modern courtyard' AS title,
         'A paved courtyard with herbs and tomatoes in raised timber beds, planters climbing one wall, and a sofa corner under a small tree. Warm lights carry it into the evening.' AS description,
         'Modern' AS style, 'Sun and part shade' AS sunlight, 'modern-courtyard-garden' AS photo
  UNION ALL
  SELECT 2, 'Cottage flower garden',
         'A curved gravel path runs under a rose arch, between hydrangeas, coneflowers, daisies and salvia. A timber bench sits against the house wall.',
         'Cottage', 'Full sun', 'cottage-flower-garden'
  UNION ALL
  SELECT 3, 'Formal fountain garden',
         'Clipped hedges and rounded shrubs frame a tiered stone fountain. The beds are symmetrical, filled with roses, lavender and white hydrangeas.',
         'Formal', 'Sun and part shade', 'formal-fountain-garden'
  UNION ALL
  SELECT 4, 'Drought-tolerant garden',
         'Agave, aloe, barrel cacti and tall grasses in pale gravel, with boulders and wide paving slabs leading to a seating area.',
         'Low water', 'Full sun', 'drought-tolerant-garden'
  UNION ALL
  SELECT 5, 'Tropical courtyard',
         'Palms, big-leaved plants and red anthuriums around a pond with a small waterfall. Stepping stones lead to a stone bench under a leafy pergola.',
         'Tropical', 'Part shade', 'tropical-courtyard-garden'
  UNION ALL
  SELECT 6, 'Modern backyard',
         'A round lawn edged by a paved path, with stone-walled beds of lavender, hydrangea and grasses. A pergola covers the seating by the house.',
         'Modern', 'Sun and part shade', 'modern-backyard-garden'
  UNION ALL
  SELECT 7, 'Balcony garden',
         'A ladder shelf of herbs and salad leaves, flower boxes on the railing, a hanging basket and a small table for two. Everything grows in pots.',
         'Balcony', 'Sun and part shade', 'balcony-garden'
  UNION ALL
  SELECT 8, 'Modern flower path',
         'Straight paving set in dark pebbles beside concrete planters of lavender, coneflowers, white hydrangea and tall grasses, with low lights along the way.',
         'Modern', 'Sun and part shade', 'modern-flower-path-garden'
  UNION ALL
  SELECT 9, 'Desert courtyard',
         'Column cactus, prickly pear, agave and barrel cacti among boulders and pale gravel, with large slabs leading to the door.',
         'Desert', 'Full sun', 'desert-courtyard-garden'
) AS s
LEFT JOIN `design_templates` AS existing ON existing.title = s.title
WHERE existing.id IS NULL
ORDER BY s.sort_order;
