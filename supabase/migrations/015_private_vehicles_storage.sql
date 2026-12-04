-- 1. Create the private bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('private-vehicles', 'private-vehicles', false);

-- 2. Allow active staff to upload images
CREATE POLICY "active_staff_insert_private_vehicles"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'private-vehicles' AND
  EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid() AND is_active = true)
);

-- 3. Allow active staff to view images (required for the admin dashboard to show draft images)
CREATE POLICY "active_staff_select_private_vehicles"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'private-vehicles' AND
  EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid() AND is_active = true)
);

-- 4. Allow active staff to update image metadata
CREATE POLICY "active_staff_update_private_vehicles"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'private-vehicles' AND
  EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid() AND is_active = true)
)
WITH CHECK (
  bucket_id = 'private-vehicles' AND
  EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid() AND is_active = true)
);

-- 5. Allow active staff to delete images
CREATE POLICY "active_staff_delete_private_vehicles"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'private-vehicles' AND
  EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid() AND is_active = true)
);