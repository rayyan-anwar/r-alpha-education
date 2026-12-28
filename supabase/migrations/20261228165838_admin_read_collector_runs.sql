-- Allow administrators to inspect collector health in the in-app command centre.
-- Collector run details remain unavailable to anonymous users and non-admin accounts.
GRANT SELECT ON TABLE public.collector_runs TO authenticated;

CREATE POLICY collector_runs_admin_read
ON public.collector_runs
FOR SELECT
TO authenticated
USING (private.has_role('admin'));