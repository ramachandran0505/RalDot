alter table public.messages
  add column reply_to bigint references public.messages(id) on delete set null,
  add column reply_preview jsonb;

create index messages_reply_to_idx on public.messages(reply_to) where reply_to is not null;

create function public.raldot_set_reply_preview()
returns trigger language plpgsql security invoker set search_path = '' as $$
declare original record;
begin
  new.reply_preview := null;
  if new.reply_to is null then return new; end if;

  select sender, body, attachment_name into original
  from public.messages
  where id = new.reply_to
    and ((sender = new.sender and recipient = new.recipient)
      or (sender = new.recipient and recipient = new.sender));

  if not found then
    raise exception 'Choose a message in this conversation.' using errcode = '23514';
  end if;

  new.reply_preview := jsonb_build_object(
    'sender', original.sender,
    'text', left(coalesce(original.attachment_name, original.body), 180)
  );
  return new;
end;
$$;

create trigger raldot_set_reply_preview
before insert or update of reply_to on public.messages
for each row execute function public.raldot_set_reply_preview();

grant insert (reply_to) on public.messages to authenticated;
