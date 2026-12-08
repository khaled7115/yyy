-- Run in Supabase SQL Editor. Multi-user + private group (max 3 members) with RLS.
create table profiles(id uuid primary key references auth.users on delete cascade,display_name text,level text default 'A1',role text default 'member' check(role in('member','admin')),created_at timestamptz default now());
create table groups(id uuid primary key default gen_random_uuid(),name text not null,owner_id uuid references profiles(id),invite_code text unique default substr(md5(random()::text),1,8),created_at timestamptz default now());
create table group_members(group_id uuid references groups on delete cascade,user_id uuid references profiles on delete cascade,joined_at timestamptz default now(),primary key(group_id,user_id));
create table user_progress(user_id uuid primary key references profiles on delete cascade,xp int default 0,streak int default 0,updated_at timestamptz default now());
create table user_skills(user_id uuid references profiles on delete cascade,skill text,score int default 0,primary key(user_id,skill));
create table vocabulary(id uuid primary key default gen_random_uuid(),word text,ipa text,meaning text,example text,level text);
create table user_vocabulary(user_id uuid references profiles on delete cascade,vocab_id uuid references vocabulary on delete cascade,box int default 1,next_review date default current_date,primary key(user_id,vocab_id));
create table lesson_completions(id uuid primary key default gen_random_uuid(),user_id uuid references profiles on delete cascade,lesson_ref text,completed_at timestamptz default now());
create table quiz_attempts(id uuid primary key default gen_random_uuid(),user_id uuid references profiles on delete cascade,quiz_type text,score int,total int,seconds int,created_at timestamptz default now());
create table study_sessions(id uuid primary key default gen_random_uuid(),user_id uuid references profiles on delete cascade,minutes int,skill text,created_at timestamptz default now());
create table achievements(id text primary key,title text,xp int);
create table user_achievements(user_id uuid references profiles on delete cascade,achievement_id text references achievements,earned_at timestamptz default now(),primary key(user_id,achievement_id));
create table group_challenges(id uuid primary key default gen_random_uuid(),group_id uuid references groups on delete cascade,title text,ends_at timestamptz);
create table challenge_participants(challenge_id uuid references group_challenges on delete cascade,user_id uuid references profiles on delete cascade,points int default 0,primary key(challenge_id,user_id));
create table shared_resources(id uuid primary key default gen_random_uuid(),group_id uuid references groups on delete cascade,owner_id uuid references profiles,title text,body text);
create table friendships(a uuid references profiles,b uuid references profiles,primary key(a,b));

create function is_member(g uuid) returns boolean language sql security definer stable as $$select exists(select 1 from group_members where group_id=g and user_id=auth.uid())$$;
create function is_admin() returns boolean language sql security definer stable as $$select exists(select 1 from profiles where id=auth.uid() and role='admin')$$;
create function same_group(u uuid) returns boolean language sql security definer stable as $$select exists(select 1 from group_members a join group_members b using(group_id) where a.user_id=auth.uid() and b.user_id=u)$$;
-- enforce max 3 members
create function limit_members() returns trigger language plpgsql as $$begin if (select count(*) from group_members where group_id=new.group_id)>=3 then raise exception 'Group is full (max 3)'; end if; return new; end$$;
create trigger t_limit before insert on group_members for each row execute function limit_members();
-- join via invite code (safe: code is secret)
create function join_group(code text) returns void language plpgsql security definer as $$declare g uuid;begin select id into g from groups where invite_code=code;if g is null then raise exception 'Invalid code';end if;insert into group_members(group_id,user_id) values(g,auth.uid());end$$;
-- auto-create profile on signup
create function handle_new_user() returns trigger language plpgsql security definer as $$begin insert into profiles(id,display_name) values(new.id,split_part(new.email,'@',1));insert into user_progress(user_id) values(new.id);return new;end$$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();

do $$declare t text;begin foreach t in array array['profiles','groups','group_members','user_progress','user_skills','vocabulary','user_vocabulary','lesson_completions','quiz_attempts','study_sessions','achievements','user_achievements','group_challenges','challenge_participants','shared_resources','friendships'] loop execute format('alter table %I enable row level security',t);end loop;end$$;
-- private data: owner only
do $$declare t text;begin foreach t in array array['user_skills','user_vocabulary','lesson_completions','quiz_attempts','study_sessions','user_achievements'] loop execute format('create policy own on %I for all using(user_id=auth.uid()) with check(user_id=auth.uid())',t);end loop;end$$;
create policy prof_read on profiles for select using(id=auth.uid() or same_group(id) or is_admin());
create policy prof_upd on profiles for update using(id=auth.uid()) with check(id=auth.uid() and role=(select role from profiles where id=auth.uid()));
create policy prog_read on user_progress for select using(user_id=auth.uid() or same_group(user_id));
create policy prog_write on user_progress for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy grp_read on groups for select using(is_member(id) or owner_id=auth.uid());
create policy grp_ins on groups for insert with check(owner_id=auth.uid());
create policy gm_read on group_members for select using(is_member(group_id));
create policy gm_leave on group_members for delete using(user_id=auth.uid());
create policy gc_read on group_challenges for select using(is_member(group_id));
create policy gc_ins on group_challenges for insert with check(is_member(group_id));
create policy cp_read on challenge_participants for select using(exists(select 1 from group_challenges c where c.id=challenge_id and is_member(c.group_id)));
create policy cp_own on challenge_participants for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy sr_read on shared_resources for select using(is_member(group_id));
create policy sr_ins on shared_resources for insert with check(owner_id=auth.uid() and is_member(group_id));
create policy fr_own on friendships for all using(a=auth.uid()) with check(a=auth.uid());
create policy content_read on vocabulary for select using(auth.role()='authenticated');
create policy content_admin on vocabulary for all using(is_admin()) with check(is_admin());
create policy ach_read on achievements for select using(auth.role()='authenticated');
create policy ach_admin on achievements for all using(is_admin()) with check(is_admin());
