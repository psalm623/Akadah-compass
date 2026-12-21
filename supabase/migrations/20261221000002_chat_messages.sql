-- AI Career Counsellor chat history
create table compass.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references compass.profiles (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) <= 8000),
  created_at timestamptz not null default now()
);
create index chat_messages_user_idx on compass.chat_messages (user_id, created_at);

alter table compass.chat_messages enable row level security;

grant select, delete on compass.chat_messages to authenticated;
revoke insert, update on compass.chat_messages from authenticated;
grant all on compass.chat_messages to service_role;

-- Chats are private to the student (not shared with parents or counsellors).
create policy "chat view own" on compass.chat_messages for select to authenticated
  using (user_id = auth.uid());
create policy "chat delete own" on compass.chat_messages for delete to authenticated
  using (user_id = auth.uid());
-- Inserts happen only in the ai-counsellor Edge Function (service role), which enforces the free limit.
