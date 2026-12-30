-- Supabase's default privileges give anon and authenticated every privilege on new public tables, so the
-- narrow grants in the earlier migrations never limited anything. RLS already blocks the extra access;
-- this makes the grants a second barrier. It touches only Mi Academia's tables and no rows.
begin;

revoke all on public.review_cards, public.study_days from anon, authenticated;

-- What the app's sync uses. Rows stay restricted by the RLS policies.
grant select, insert, update on public.review_cards to authenticated;
grant select, insert on public.study_days to authenticated;

-- keepalive.yml reads this table without a session. No policy covers anon, so it always gets zero rows.
grant select on public.review_cards to anon;

commit;
