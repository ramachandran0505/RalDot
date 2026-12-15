alter table public.messages add column edited_at timestamptz;

grant update (body) on public.messages to authenticated;
create policy edit_own_text_message on public.messages
  for update to authenticated
  using (sender = (select auth.uid()) and attachment_path is null)
  with check (sender = (select auth.uid()) and attachment_path is null);

create function public.raldot_stamp_message_edit()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if new.body is distinct from old.body then
    new.edited_at := clock_timestamp();
  end if;
  return new;
end;
$$;

create trigger raldot_stamp_message_edit
before update of body on public.messages
for each row execute function public.raldot_stamp_message_edit();
