-- New Supabase projects don't auto-grant table access to the API roles, so the app got
-- "permission denied for table profiles". RLS policies still limit which rows each user sees.
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.items to authenticated;
grant select on public.print_jobs to authenticated;
notify pgrst, 'reload schema';
