begin;
create or replace function bunyan.enrol() returns trigger language plpgsql security definer set search_path='' as $$
declare m jsonb:=new.raw_user_meta_data; inst uuid;
begin
 -- GoTrue sets invited_at after INSERT, in the same transaction. NEW is the
 -- original tuple even in a deferred trigger. Read the final provider-owned row.
 if exists(select 1 from auth.users where id=new.id and invited_at is not null) then
   select institution into strict inst from bunyan.invitations
    where email=lower(new.email) and not revoked and accepted is null and expires>now();
   insert into bunyan.profiles(id,email,role,institution) values(new.id,lower(new.email),'institution',inst);
 else
   if exists(select 1 from bunyan.invitations where email=lower(new.email)
             and not revoked and expires>now() and accepted is null) then
     raise exception 'Registration unavailable';
   end if;
   if not coalesce(length(trim(m->>'full_name')) between 1 and 150 and length(trim(m->>'org')) between 1 and 150
     and m->>'mobile' ~ '^[+]9665[0-9]{8}$' and m->>'cr' ~ '^[0-9]{10}$' and m->>'consent'='privacy-2027-01',false)
     then raise exception 'Incomplete profile'; end if;
   insert into bunyan.profiles(id,email,role,full_name,org,mobile,cr,consent_at,consent_version)
   values(new.id,lower(new.email),'developer',m->>'full_name',m->>'org',m->>'mobile',m->>'cr',now(),m->>'consent');
 end if;
 return new;
end $$;
drop trigger bunyan_signup on auth.users;
create constraint trigger bunyan_signup after insert on auth.users
 deferrable initially deferred for each row execute function bunyan.enrol();
commit;
