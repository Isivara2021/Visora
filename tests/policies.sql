\set ON_ERROR_STOP on
create role authenticated;
create role anon;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$select current_setting('test.uid',true)::uuid$$;
create schema storage;
create table storage.buckets(id text,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);
create function storage.foldername(text) returns text[] language sql as $$select string_to_array($1,'/')$$;
grant usage on schema storage,auth to authenticated;
grant all on storage.objects to authenticated;
alter table storage.objects enable row level security;
\ir ../supabase/001.sql
insert into auth.users values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
set role authenticated;
set test.uid='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
insert into vision_boards(payload) values ('{}') returning id as bid \gset
insert into storage.objects values ('inspiration',auth.uid()::text||'/1.webp');
insert into board_shares(board,payload) values (:'bid','{"preview":"published"}') returning id as token \gset
set test.uid='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
select 1/(count(*)=0)::int from vision_boards;
select 1/(count(*)=0)::int from storage.objects;
select 1/(count(*)=0)::int from board_shares;
do $$begin
begin insert into vision_boards(owner,payload) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','{}');
raise exception 'forged owner allowed';exception when insufficient_privilege then null;end;
end$$;
set role anon;
select 1/(read_share(:'token')='published')::int;
set role authenticated;
set test.uid='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
delete from vision_boards where id=:'bid';
set role anon;
select 1/(read_share(:'token') is null)::int;
