-- Prevent duplicate VINs (ignores NULLs)
CREATE UNIQUE INDEX IF NOT EXISTS idx_vehicles_vin_unique 
ON vehicles (vin) 
WHERE vin IS NOT NULL;

-- Prevent duplicate registration numbers (ignores NULLs)
-- Note: Replace 'registration_number' with the exact column name found in Step 1 if different
CREATE UNIQUE INDEX IF NOT EXISTS idx_vehicles_registration_unique 
ON vehicles (registration_number) 
WHERE registration_number IS NOT NULL;