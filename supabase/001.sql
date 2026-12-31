begin;
create function public.touch_updated() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now();return new;end $$;
do $$
declare t text;
begin
foreach t in array array['profiles','vision_boards','board_elements','questionnaire_responses','board_templates','uploaded_assets','board_shares','generation_history'] loop
execute format('create table public.%I (
id uuid primary key default gen_random_uuid(),
owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
payload jsonb not null check(jsonb_typeof(payload)=''object''),
created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
unique(owner,id))',t);
execute format('alter table public.%I enable row level security',t);
execute format('grant select,insert,update,delete on public.%I to authenticated',t);
execute format('create policy own on public.%I for all to authenticated using(owner=auth.uid()) with check(owner=auth.uid())',t);
execute format('create trigger touch before update on public.%I for each row execute function public.touch_updated()',t);
end loop;
end $$;
alter table public.profiles add unique(owner);
alter table public.questionnaire_responses add unique(owner);
alter table public.board_elements add board uuid not null,add foreign key(owner,board) references public.vision_boards(owner,id) on delete cascade;
alter table public.board_shares add board uuid not null,add foreign key(owner,board) references public.vision_boards(owner,id) on delete cascade,add unique(owner,board);
create function public.read_share(token uuid) returns text language sql stable security definer set search_path='' as $$
select payload->>'preview' from public.board_shares where id=token $$;
grant execute on function public.read_share(uuid) to anon,authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('inspiration','inspiration',false,8000000,array['image/webp']);
create policy own_inspiration on storage.objects for all to authenticated using(bucket_id='inspiration' and (storage.foldername(name))[1]=auth.uid()::text) with check(bucket_id='inspiration' and (storage.foldername(name))[1]=auth.uid()::text);
commit;
