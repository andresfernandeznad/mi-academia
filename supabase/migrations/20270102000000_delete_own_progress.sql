-- "Borrar mi progreso": each learner can delete their own rows, and only those.
create policy "Delete own cards" on public.review_cards
  for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "Delete own study days" on public.study_days
  for delete to authenticated
  using ((select auth.uid()) = user_id);

grant delete on public.review_cards, public.study_days to authenticated;
