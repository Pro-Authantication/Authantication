revoke all on public.profiles from authenticated, anon, public;
revoke all on public.consent_records from authenticated, anon, public;
revoke all on public.privacy_requests from authenticated, anon, public;
grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.consent_records to authenticated;
grant select, insert on public.privacy_requests to authenticated;
