-- Dedicated Bunyan project only. The signup trigger applies to every Auth user.
begin;
create schema bunyan;
revoke all on schema bunyan from public, anon, authenticated;
create table bunyan.institutions (
 id uuid primary key default gen_random_uuid(), name text not null, licence text unique not null,
 active boolean not null default true
);
create table bunyan.invitations (
 email text primary key check(email=lower(trim(email))), institution uuid not null references bunyan.institutions,
 expires timestamptz not null default now()+interval '1 hour', revoked boolean not null default false,
 accepted timestamptz
);
create table bunyan.profiles (
 id uuid primary key references auth.users, role text not null check(role in ('developer','institution')),
 institution uuid references bunyan.institutions, email text not null,
 active boolean not null default true, consent_at timestamptz, consent_version text,
 full_name text, org text, mobile text, cr text,
 check ((role='institution')=(institution is not null))
);
-- Each record has an individual owner. Only explicitly shared records cross the owner boundary.
create table bunyan.items (
 id uuid primary key default gen_random_uuid(), owner_id uuid references bunyan.profiles,
 section text not null, title text not null, status text, details text
);
create table bunyan.shares (
 item uuid references bunyan.items, institution uuid references bunyan.institutions,
 primary key(item,institution)
);
alter table bunyan.institutions enable row level security;
alter table bunyan.invitations enable row level security;
alter table bunyan.profiles enable row level security;
alter table bunyan.items enable row level security;
alter table bunyan.shares enable row level security;
revoke all on all tables in schema bunyan from public, anon, authenticated;

create function bunyan.enrol() returns trigger language plpgsql security definer set search_path='' as $$
declare m jsonb:=new.raw_user_meta_data; inst uuid;
begin
 if new.invited_at is not null then
   select institution into strict inst from bunyan.invitations
    where email=lower(new.email) and not revoked and accepted is null and expires>now();
   insert into bunyan.profiles(id,email,role,institution) values(new.id,lower(new.email),'institution',inst);
 else
   if not coalesce(length(trim(m->>'full_name')) between 1 and 150 and length(trim(m->>'org')) between 1 and 150
     and m->>'mobile' ~ '^[+]9665[0-9]{8}$' and m->>'cr' ~ '^[0-9]{10}$' and m->>'consent'='privacy-2027-01',false)
     then raise exception 'Incomplete profile'; end if;
   insert into bunyan.profiles(id,email,role,full_name,org,mobile,cr,consent_at,consent_version)
   values(new.id,lower(new.email),'developer',m->>'full_name',m->>'org',m->>'mobile',m->>'cr',now(),m->>'consent');
 end if;
 return new;
end $$;
create trigger bunyan_signup after insert on auth.users for each row execute function bunyan.enrol();

-- Revalidate the session on every read, including JWTs issued before logout or suspension.
create function bunyan.current_member() returns bunyan.profiles language sql stable security definer set search_path='' as $$
 select p.* from bunyan.profiles p join auth.users u on u.id=p.id
 join auth.sessions s on s.user_id=u.id and s.id=(auth.jwt()->>'session_id')::uuid
 where p.id=auth.uid() and p.active and u.email_confirmed_at is not null
 and (s.not_after is null or s.not_after>now()) and (u.banned_until is null or u.banned_until<=now())
 and (p.role='developer' or (lower(u.email)=p.email and u.invited_at is not null
 and exists(select 1 from bunyan.institutions i where i.id=p.institution and i.active)))
$$;
create function public.bunyan_accept() returns void language plpgsql security definer set search_path='' as $$
declare p bunyan.profiles:=bunyan.current_member();
begin
 update bunyan.invitations set accepted=now() where email=p.email and institution=p.institution
   and not revoked and expires>now() and accepted is null and p.consent_at is null;
 if not found then raise exception 'Invitation unavailable'; end if;
 update bunyan.profiles set consent_at=now(),consent_version='privacy-2027-01' where id=p.id;
end $$;
create function public.bunyan_workspace() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p bunyan.profiles:=bunyan.current_member(); inst bunyan.institutions;
begin
 if p.id is null or p.consent_at is null then return null; end if;
 select * into inst from bunyan.institutions where id=p.institution;
 return jsonb_build_object('id',p.id,'role',p.role,'org',coalesce(inst.name,p.org),
   'identifier',coalesce(inst.licence,p.cr),'mobile',p.mobile,'name',p.full_name,
   'items',coalesce((select jsonb_agg(to_jsonb(it)-'owner_id') from bunyan.items it
     where (p.role='developer' and it.owner_id=p.id)
       or exists(select 1 from bunyan.shares sh where sh.item=it.id and sh.institution=p.institution)), '[]'::jsonb));
end $$;
revoke execute on all functions in schema bunyan from public,anon,authenticated;
revoke execute on function public.bunyan_workspace(),public.bunyan_accept() from public,anon;
grant execute on function public.bunyan_workspace(),public.bunyan_accept() to authenticated;
commit;
