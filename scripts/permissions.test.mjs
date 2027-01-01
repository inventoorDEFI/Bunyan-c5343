import {PGlite} from '@electric-sql/pglite';
import {readFile,readdir} from 'node:fs/promises';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const pg=new PGlite();
const uuid=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const sql=s=>pg.exec(s);
const login=n=>sql(`reset role; set role authenticated; set test.uid='${uuid(n)}'; set test.sid='${uuid(n+10)}';`);
const workspace=async()=> (await pg.query('select public.bunyan_workspace() as data')).rows[0].data;
test('isolated Postgres access controls',async t=>{
 t.after(()=>pg.close());
 await sql(`create role authenticated; create role anon; create schema auth;
 create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz, invited_at timestamptz, raw_user_meta_data jsonb,banned_until timestamptz);
 create table auth.sessions(id uuid,user_id uuid,not_after timestamptz);
 create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;
 create function auth.jwt() returns jsonb language sql as $$select jsonb_build_object('session_id',current_setting('test.sid'))$$;`);
 for (const file of (await readdir('supabase/migrations')).filter(f=>f.endsWith('.sql')).sort()) {
   await sql(await readFile('supabase/migrations/'+file,'utf8'));
 }
 for(const n of [1,2]){
   await sql(`insert into bunyan.institutions values('${uuid(n)}','Firm ${n}','L${n}',true);
   insert into bunyan.invitations(email,institution) values ('i${n}@example.invalid','${uuid(n)}');
   insert into auth.users values ('${uuid(n)}','d${n}@example.invalid',now(),null,'{"org":"Developer ${n}","cr":"1234567890","mobile":"+966500000000","full_name":"Test","role":"institution","consent":"privacy-2027-01"}'),
   ('${uuid(n+2)}','i${n}@example.invalid',now(),null,'{}');
   update auth.users set invited_at=now() where id='${uuid(n+2)}';
   `);
   // The deferred enrollment trigger runs at commit, before application records are created.
   await sql(`insert into auth.sessions values ('${uuid(n+10)}','${uuid(n)}',null),('${uuid(n+12)}','${uuid(n+2)}',null);
   insert into bunyan.items values ('${uuid(20+n)}','${uuid(n)}','projects','Project ${n}');
   insert into bunyan.shares values ('${uuid(20+n)}','${uuid(n)}');`);
 }
 await t.test('provider invitation without prior approval is denied', async()=>{
   await assert.rejects(sql(`insert into auth.users values('${uuid(6)}','unknown@example.invalid',now(),now(),'{}')`),/no rows/);
 });
 await t.test('pending invitation cannot be claimed by ordinary signup',async()=>{
   await sql("insert into bunyan.invitations(email,institution) select 'pending@example.invalid',id from bunyan.institutions limit 1");
   await assert.rejects(sql(`insert into auth.users values('${uuid(7)}','pending@example.invalid',now(),null,'{"org":"Company","full_name":"Test","mobile":"+966500000000","cr":"1234567890","consent":"privacy-2027-01"}')`),/Registration unavailable/);
 });
 await t.test('anonymous and demo cannot read',async()=>{await sql('set role anon');await assert.rejects(workspace);await assert.rejects(sql('select * from bunyan.items'))});
 await t.test('developer cannot elevate or read another project',async()=>{await login(1);const a=await workspace();assert.equal(a.role,'developer');assert.deepEqual(a.items.map(x=>x.title),['Project 1']);await assert.rejects(sql("update bunyan.profiles set role='institution'"));await assert.rejects(sql('select bunyan_accept()'))});
 await t.test('invitation requires consent, is single-use and isolates institutions',async()=>{await login(3);assert.equal(await workspace(),null);await sql('select bunyan_accept()');await assert.rejects(sql('select bunyan_accept()'));assert.deepEqual((await workspace()).items.map(x=>x.title),['Project 1'])});
 await t.test('expired and revoked invitations denied',async()=>{for(const change of ["expires=now()","expires=now()+interval '1 hour',revoked=true"]){await sql(`reset role; update bunyan.invitations set ${change} where accepted is null`);await login(4);await assert.rejects(sql('select bunyan_accept()'));assert.equal(await workspace(),null)}});
 await t.test('suspension prevents access immediately',async()=>{await sql('reset role;update bunyan.profiles set active=false');await login(1);assert.equal(await workspace(),null)});
 await t.test('expired sessions and logout deny access',async()=>{await sql('reset role;update bunyan.profiles set active=true;update auth.sessions set not_after=now()');await login(1);assert.equal(await workspace(),null);await sql('reset role;delete from auth.sessions');await login(3);assert.equal(await workspace(),null)});
});
