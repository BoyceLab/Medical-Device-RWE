-- SQLite, one synthetic signed order per person at day 0.
-- Parameters: :window (inclusive), :claims, :supplier, :report (0 or 1).
WITH population AS (
 SELECT DISTINCT person,age_band FROM events WHERE event='Order' AND day=0
), visible AS (
 SELECT * FROM events WHERE day BETWEEN 0 AND :window AND
 (source='EHR' OR (source='Claims' AND :claims=1)
 OR (source='Supplier' AND :supplier=1) OR (source='Report' AND :report=1))
)
SELECT p.person,p.age_band,
 MIN(CASE WHEN v.event='Paid' THEN v.day END) AS paid_day,
 MIN(CASE WHEN v.event='Receipt' THEN v.day END) AS receipt_day,
 MIN(CASE WHEN v.event='Use' THEN v.day END) AS use_day,
 MIN(CASE WHEN v.event='Nonuse' THEN v.day END) AS nonuse_day,
 MIN(CASE WHEN v.event='Return' THEN v.day END) AS return_day
FROM population p LEFT JOIN visible v ON v.person=p.person
GROUP BY p.person,p.age_band ORDER BY p.person;
