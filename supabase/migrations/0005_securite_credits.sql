-- Sécurité des crédits IA.
-- Avant : n'importe quel compte connecté pouvait appeler refund_ai_credit (et donc
-- s'ajouter des crédits à volonté), ou consume_ai_credit sur le compte de quelqu'un d'autre.
-- Après :
-- - consume_ai_credit ne peut débiter que le compte de la personne connectée ;
-- - refund_ai_credit n'est plus appelable que par le serveur (service_role), après
--   l'échec d'un traitement IA ;
-- - handle_new_user (fonction de trigger) n'est plus exposée dans l'API.

create or replace function public.consume_ai_credit(p_user_id uuid)
returns boolean
language plpgsql
security definer set search_path = public
as $$
declare
  v_updated int;
begin
  if p_user_id is distinct from auth.uid() then
    return false;
  end if;
  update public.profiles
  set credits_ia = credits_ia - 1
  where id = p_user_id and credits_ia > 0;
  get diagnostics v_updated = row_count;
  return v_updated > 0;
end;
$$;

revoke all on function public.consume_ai_credit(uuid) from public, anon;
grant execute on function public.consume_ai_credit(uuid) to authenticated;

revoke all on function public.refund_ai_credit(uuid) from public, anon, authenticated;
grant execute on function public.refund_ai_credit(uuid) to service_role;

revoke all on function public.handle_new_user() from public, anon, authenticated;
