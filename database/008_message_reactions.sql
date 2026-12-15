create table public.rd_reactions (
  message_id bigint not null references public.messages(id) on delete cascade,
  reactor uuid not null references public.profiles(id) on delete cascade,
  emoji text not null check (emoji in ('👍','❤️','😂','😮','😢','🙏')),
  primary key (message_id, reactor)
);
alter table public.rd_reactions enable row level security;
grant select, insert, delete on public.rd_reactions to authenticated;
grant update (emoji) on public.rd_reactions to authenticated;

create policy reaction_participants on public.rd_reactions
  for select to authenticated
  using (exists (select 1 from public.messages where id = message_id));

create policy reaction_owner on public.rd_reactions
  for all to authenticated
  using (reactor = (select auth.uid()) and exists (select 1 from public.messages where id = message_id))
  with check (reactor = (select auth.uid()) and exists (select 1 from public.messages where id = message_id));

create function public.rd_set_reaction(target bigint, reaction text)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if (select auth.uid()) is null or not exists (select 1 from public.messages where id = target) then
    raise exception 'Message unavailable.';
  end if;
  if reaction is null then
    delete from public.rd_reactions where message_id = target and reactor = (select auth.uid());
  else
    insert into public.rd_reactions (message_id, reactor, emoji) values (target, (select auth.uid()), reaction)
    on conflict (message_id, reactor) do update set emoji = excluded.emoji;
  end if;
end;
$$;
revoke execute on function public.rd_set_reaction(bigint,text) from public, anon;
grant execute on function public.rd_set_reaction(bigint,text) to authenticated;
