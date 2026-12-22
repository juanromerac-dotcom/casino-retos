-- El estado privado se versiona en una única transacción. Solo la función de servidor puede escribir.
create table public.salas (
 codigo text primary key check(codigo ~ '^[0-9]{6}$'),
 pantalla text unique not null check(pantalla <> codigo),
 version bigint not null,
 acceso timestamptz not null default now(),
 datos jsonb not null
);
create index salas_acceso on public.salas(acceso);
create table public.avisos(codigo text primary key references public.salas on delete cascade, version bigint not null);
create table public.miembros(codigo text references public.salas on delete cascade, usuario uuid not null, jugador text not null, primary key(codigo,usuario));
create table public.partidas(id uuid primary key,codigo text references public.salas on delete cascade, reglas jsonb not null,fase text not null);
create table public.equipos(partida uuid references public.partidas on delete cascade,numero int,primary key(partida,numero));
create table public.jugadores(partida uuid references public.partidas on delete cascade,id text,nombre text,equipo int,saldo bigint check(saldo>=0),perfil jsonb,primary key(partida,id),foreign key(partida,equipo) references public.equipos);
create table public.rondas(partida uuid references public.partidas on delete cascade,numero int,prueba int,datos jsonb,primary key(partida,numero));
create table public.apuestas(partida uuid,ronda int,jugador text,importe bigint check(importe>=0),opcion text,primary key(partida,ronda,jugador),foreign key(partida,ronda) references public.rondas on delete cascade);
create table public.resultados(partida uuid,ronda int,jugador text,datos jsonb,primary key(partida,ronda,jugador),foreign key(partida,ronda) references public.rondas on delete cascade);
create table public.comodines(partida uuid,jugador text,cartas jsonb,primary key(partida,jugador),foreign key(partida,jugador) references public.jugadores on delete cascade);
create table public.votaciones(partida uuid,ronda int,opcion text,votos int,primary key(partida,ronda,opcion),foreign key(partida,ronda) references public.rondas on delete cascade);
create table public.movimientos(partida uuid references public.partidas on delete cascade,secuencia bigint,jugador text,ronda int,importe bigint,concepto text,primary key(partida,secuencia));
create table public.historial(partida uuid references public.partidas on delete cascade,ronda int,datos jsonb,primary key(partida,ronda));
do $$
declare t text;
begin
 foreach t in array array['salas','avisos','miembros','partidas','equipos','jugadores','rondas','apuestas','resultados','comodines','votaciones','movimientos','historial'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public, anon, authenticated',t);
 execute format('grant all on public.%I to service_role',t);
 end loop;
end $$;
grant select on public.miembros, public.avisos to authenticated;
create policy solo_mi_vinculo on public.miembros for select to authenticated using(usuario=(select auth.uid()));
create policy avisos_de_mi_sala on public.avisos for select to authenticated using(exists(select 1 from public.miembros m where m.codigo=avisos.codigo and m.usuario=(select auth.uid())));
alter publication supabase_realtime add table public.avisos;

create function public.guardar_mesa(documento jsonb, anterior bigint, actualizar boolean default true)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
 c text:=documento->>'code'; v bigint:=(documento->>'version')::bigint; s jsonb:=documento->'state';
 pid uuid:=(s->>'id')::uuid; n int:=(s->>'round')::int; p jsonb; k text; item jsonb;
begin
 if v<>anterior+1 then return false; end if;
 if anterior=0 then
 insert into public.salas values(c,documento->>'watch',v,now(),documento) on conflict do nothing;
 else
 update public.salas set datos=documento,version=v,acceso=now() where codigo=c and version=anterior;
 end if;
 if not found then return false;end if;
 if not actualizar then return true;end if;
 delete from public.miembros where codigo=c;
 insert into public.miembros select c,key::uuid,value from jsonb_each_text(documento->'keys');
 insert into public.partidas values(pid,c,s->'config',s->>'phase') on conflict(id) do update set fase=excluded.fase;
 delete from public.jugadores where partida=pid;
 for p in select value from jsonb_array_elements(s->'players') loop
 insert into public.equipos values(pid,(p->>'team')::int) on conflict do nothing;
 insert into public.jugadores values(pid,p->>'id',p->>'name',(p->>'team')::int,(p->>'chips')::bigint,p);
 insert into public.comodines values(pid,p->>'id',p->'wild');
 end loop;
 if n>0 then
 insert into public.rondas values(pid,n,(s->>'challenge')::int,s->'groups') on conflict(partida,numero) do update set prueba=excluded.prueba,datos=excluded.datos;
 for k,item in select * from jsonb_each(s->'bets') loop
 insert into public.apuestas values(pid,n,k,(item->>'amount')::bigint,item->>'target') on conflict do nothing;
 end loop;
 for k,item in select * from jsonb_each(s->'scores') loop
 insert into public.resultados values(pid,n,k,item) on conflict(partida,ronda,jugador) do update set datos=excluded.datos;
 end loop;
 insert into public.votaciones select pid,n,value,count(*)::int from jsonb_each_text(s->'votes') group by value on conflict(partida,ronda,opcion) do update set votos=excluded.votos;
 if jsonb_array_length(s->'records')=n then
 insert into public.historial values(pid,n,s->'records'->(n-1)) on conflict do nothing;
 end if;
 end if;
 insert into public.movimientos select pid,ordinality,value->>'id',(value->>'round')::int,(value->>'amount')::bigint,value->>'reason' from jsonb_array_elements(s->'ledger') with ordinality on conflict do nothing;
 insert into public.avisos values(c,v) on conflict(codigo) do update set version=excluded.version;
 return true;
end $$;
revoke all on function public.guardar_mesa(jsonb,bigint,boolean) from public, anon,authenticated;
grant execute on function public.guardar_mesa(jsonb,bigint,boolean) to service_role;
-- La función de salas también depura las mesas con más de 24 horas cuando se crean otras nuevas.

