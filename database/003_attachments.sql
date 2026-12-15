alter table public.messages
  add column attachment_path text,
  add column attachment_name text,
  add constraint messages_attachment_fields check (
    (attachment_path is null and attachment_name is null)
    or (
      attachment_path is not null and attachment_name is not null
      and char_length(attachment_name) between 1 and 180
      and attachment_path ~ ('^' || sender::text || '/[a-z0-9-]{16,80}$')
    )
  );
create unique index messages_attachment_path_idx
  on public.messages (attachment_path) where attachment_path is not null;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('raldot-attachments', 'raldot-attachments', false, 6291456,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic',
        'video/mp4', 'video/quicktime', 'video/webm', 'application/pdf',
        'text/plain', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation']);

create policy raldot_attachment_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'raldot-attachments'
    and name ~ ('^' || (select auth.uid())::text || '/[a-z0-9-]{16,80}$'));

create policy raldot_attachment_read on storage.objects
  for select to authenticated
  using (bucket_id = 'raldot-attachments' and (
    split_part(name, '/', 1) = (select auth.uid())::text
    or exists (
      select 1 from public.messages m
      where m.attachment_path = storage.objects.name and m.recipient = (select auth.uid())
    )
  ));

create policy raldot_attachment_cleanup on storage.objects
  for delete to authenticated
  using (bucket_id = 'raldot-attachments'
    and split_part(name, '/', 1) = (select auth.uid())::text
    and not exists (select 1 from public.messages m where m.attachment_path = storage.objects.name));
