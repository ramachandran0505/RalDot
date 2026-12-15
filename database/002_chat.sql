alter table public.messages add column read_at timestamptz;
create table public.rd_presence(member uuid primary key references public.profiles on delete cascade, seen timestamptz not null);
create table public.rd_typing(member uuid primary key references public.profiles on delete cascade, target uuid not null references public.profiles on delete cascade, until_at timestamptz not null);
create table public.rd_photos(member uuid primary key references public.profiles on delete cascade, photo text not null check(length(photo)<=480000 and left(photo,4)='/9j/' and photo ~ '^[A-Za-z0-9+/=]+$'), stamp timestamptz default now());
alter table public.rd_presence enable row level security;
alter table public.rd_typing enable row level security;
alter table public.rd_photos enable row level security;
revoke all on public.rd_presence,public.rd_typing,public.rd_photos from public,anon,authenticated;
grant select on public.rd_presence,public.rd_typing,public.rd_photos to authenticated;
create policy member_list on public.rd_presence for select to authenticated using(true);
create policy photos on public.rd_photos for select to authenticated using(true);
create policy typing_private on public.rd_typing for select to authenticated using(target=(select auth.uid()));
create function public.rd_signal(kind text,peer uuid default null,pic text default null,upto bigint default null)
returns void language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
if actor is null then raise exception 'Sign in required';end if;
case kind
when 'pulse' then insert into public.rd_presence values(actor,now()) on conflict(member) do update set seen=now();
when 'away' then delete from public.rd_presence where member=actor;delete from public.rd_typing where member=actor;
when 'typing' then insert into public.rd_typing values(actor,peer,now()+interval '5 seconds') on conflict(member) do update set target=peer,until_at=excluded.until_at;
when 'stop' then delete from public.rd_typing where member=actor and target=peer;
when 'photo' then
 if pic is null then delete from public.rd_photos where member=actor;
 else insert into public.rd_photos values(actor,pic,now()) on conflict(member) do update set photo=pic,stamp=now();end if;
when 'read' then update public.messages set read_at=now() where sender=peer and recipient=actor and read_at is null and id<=upto;
else raise exception 'Unknown action';end case;
end;$$;
create function public.rd_inbox(prefix text default '') returns table(id uuid,handle text,online boolean,typing boolean,stamp timestamptz,preview text,sent_at timestamptz,unread bigint,mine boolean,opened boolean)
language sql stable security invoker set search_path='' as $$
 select p.id,p.handle,coalesce(a.seen>now()-interval '55 seconds',false),coalesce(t.until_at>now(),false),f.stamp,left(m.body,90),m.created_at,
 (select count(*) from public.messages u where u.recipient=auth.uid() and u.sender=p.id and u.read_at is null),m.sender=auth.uid(),m.read_at is not null
 from public.profiles p left join public.rd_presence a on a.member=p.id left join public.rd_typing t on t.member=p.id and t.target=auth.uid() left join public.rd_photos f on f.member=p.id
 left join lateral (select * from public.messages x where (x.sender=p.id and x.recipient=auth.uid()) or (x.recipient=p.id and x.sender=auth.uid()) order by x.id desc limit 1) m on true
 where p.id<>auth.uid() and starts_with(p.handle,prefix)
 order by m.created_at desc nulls last,p.handle limit 80
$$;
revoke execute on function public.rd_signal(text,uuid,text,bigint),public.rd_inbox(text) from public,anon;
grant execute on function public.rd_signal(text,uuid,text,bigint),public.rd_inbox(text) to authenticated;
notify pgrst,'reload schema';
