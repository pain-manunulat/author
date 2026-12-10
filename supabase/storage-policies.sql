
-- PAIN MANUNULAT STORAGE SECURITY

-- Admin-only uploads
create policy "Admins upload website images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id in ('covers', 'author-assets')
  and public.is_author_admin()
);

-- Admin-only updates
create policy "Admins update website images"
on storage.objects
for update
to authenticated
using (
  bucket_id in ('covers', 'author-assets')
  and public.is_author_admin()
)
with check (
  bucket_id in ('covers', 'author-assets')
  and public.is_author_admin()
);

-- Admin-only deletion
create policy "Admins delete website images"
on storage.objects
for delete
to authenticated
using (
  bucket_id in ('covers', 'author-assets')
  and public.is_author_admin()
);
