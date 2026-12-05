-- 1. Revoke DELETE privilege from all non-superuser roles as a baseline
REVOKE DELETE ON TABLE public.vehicles FROM authenticated, anon, service_role;

-- 2. Create a safety trigger to absolutely prevent hard deletion, 
-- even if a privileged role attempts it.
CREATE OR REPLACE FUNCTION public.prevent_vehicle_hard_delete()
RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'Hard deletion of vehicles is strictly prohibited. Please use the archive operation (listing_status = ''archived'') instead.';
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_prevent_vehicle_hard_delete
BEFORE DELETE ON public.vehicles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_vehicle_hard_delete();