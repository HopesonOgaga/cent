-- Help & Support: "Ask a question" requests.
-- Run in the Supabase SQL editor (or save as a migration).

create table if not exists public.support_requests (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  user_id         uuid null references auth.users (id) on delete set null,
  reference       text not null unique,
  full_name       text not null check (char_length(full_name) between 2 and 200),
  email           text not null check (char_length(email) <= 320),
  phone           text null,
  topic           text not null,
  question        text not null check (char_length(question) between 10 and 1000),
  contact_method  text not null check (contact_method in ('email', 'phone')),
  call_time       text null check (call_time in ('morning', 'afternoon', 'evening')),
  asset           text null,
  network         text null,
  amount          numeric null check (amount is null or amount > 0),
  tx_hash         text null,
  tx_date         date null,
  attachment_url  text null,
  status          text not null default 'open' check (status in ('open', 'in_progress', 'answered', 'closed')),
  constraint phone_needed_for_calls check (contact_method <> 'phone' or phone is not null)
);

create index if not exists support_requests_user_id_idx on public.support_requests (user_id);

alter table public.support_requests enable row level security;

-- Anyone (logged in or not) can send a question.
-- A logged-in user can only attach their own user_id; guests must leave it empty.
create policy "Anyone can create a support request"
  on public.support_requests
  for insert
  to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

-- People can read only their own requests. (Staff use the service role, which bypasses RLS.)
create policy "Users can read their own support requests"
  on public.support_requests
  for select
  to authenticated
  using (user_id = auth.uid());

-- Note: the insert from the app should not ask for the row back
-- (.insert() without .select()), because guests cannot read rows.

-- ── Screenshot uploads ───────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('support-attachments', 'support-attachments', false, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/heic'])
on conflict (id) do nothing;

create policy "Anyone can upload a support screenshot"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'support-attachments');

create policy "Users can read their own support screenshots"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'support-attachments' and (storage.foldername(name))[1] = auth.uid()::text);
