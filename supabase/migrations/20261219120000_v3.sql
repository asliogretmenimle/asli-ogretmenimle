-- =============================================================================
-- v3: güvenlik sıkılaştırma, analitik koruması, Stüdyo kayıt/kullanım, yeni AI modülleri
-- (Ders planı + çalışma kâğıdı, LGS denemesi). Tekrar çalıştırılabilir.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1) Güvenlik (Supabase advisors)
-- -----------------------------------------------------------------------------

-- Yalnızca giriş yapmış kullanıcıların çağırması gereken fonksiyonlar (içeride ayrıca yetki denetimi var)
revoke execute on function public.add_cms_admin(text, text) from public, anon;
revoke execute on function public.remove_cms_admin(uuid) from public, anon;
revoke execute on function public.claim_first_admin() from public, anon;
revoke execute on function public.cms_analytics(integer) from public, anon;
grant execute on function public.add_cms_admin(text, text), public.remove_cms_admin(uuid), public.claim_first_admin(), public.cms_analytics(integer) to authenticated;

-- Tetikleyici fonksiyonları hiçbir rol doğrudan (RPC ile) çağırmamalı; tetikleyiciler yine çalışır
revoke execute on function public.cms_log_revision() from public, anon, authenticated;
revoke execute on function public.lesson_requests_guard() from public, anon, authenticated;
revoke execute on function public.cms_touch() from public, anon, authenticated;
revoke execute on function public.studio_touch() from public, anon, authenticated;
revoke execute on function public.lesson_requests_touch() from public, anon, authenticated;
do $$ begin
  revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
exception when undefined_function then null;
end $$;

-- is_cms_admin / is_cms_owner / cms_has_admins anon tarafından çağrılabilir KALMALI:
-- RLS kuralları ziyaretçi sorgularında is_cms_admin()'i çalıştırır, giriş ekranı cms_has_admins()'i kullanır.
-- Üçü de yalnızca true/false döndürür, veri sızdırmaz.

-- Değiştirilebilir search_path
alter function public.cms_touch() set search_path = '';
alter function public.studio_touch() set search_path = '';
alter function public.lesson_requests_touch() set search_path = '';

-- RLS: is_cms_admin() satır başına değil sorgu başına bir kez çalışsın (initplan)
drop policy if exists "admins read admins" on public.cms_admins;
create policy "admins read admins" on public.cms_admins for select using ((select public.is_cms_admin()));

drop policy if exists "public reads published" on public.cms_entries;
create policy "public reads published" on public.cms_entries for select using (status = 'published' or (select public.is_cms_admin()));
drop policy if exists "admins insert" on public.cms_entries;
create policy "admins insert" on public.cms_entries for insert with check ((select public.is_cms_admin()));
drop policy if exists "admins update" on public.cms_entries;
create policy "admins update" on public.cms_entries for update using ((select public.is_cms_admin())) with check ((select public.is_cms_admin()));
drop policy if exists "admins delete" on public.cms_entries;
create policy "admins delete" on public.cms_entries for delete using ((select public.is_cms_admin()));

drop policy if exists "admins read revisions" on public.cms_revisions;
create policy "admins read revisions" on public.cms_revisions for select using ((select public.is_cms_admin()));

drop policy if exists "admins manage settings" on public.cms_settings;
create policy "admins manage settings" on public.cms_settings for all using ((select public.is_cms_admin())) with check ((select public.is_cms_admin()));

drop policy if exists "admins manage sessions" on public.studio_sessions;
create policy "admins manage sessions" on public.studio_sessions for all using ((select public.is_cms_admin())) with check ((select public.is_cms_admin()));

drop policy if exists "admins read requests" on public.lesson_requests;
create policy "admins read requests" on public.lesson_requests for select using ((select public.is_cms_admin()));
drop policy if exists "admins update requests" on public.lesson_requests;
create policy "admins update requests" on public.lesson_requests for update using ((select public.is_cms_admin())) with check ((select public.is_cms_admin()));
drop policy if exists "admins delete requests" on public.lesson_requests;
create policy "admins delete requests" on public.lesson_requests for delete using ((select public.is_cms_admin()));

drop policy if exists "admins read views" on public.page_views;
create policy "admins read views" on public.page_views for select using ((select public.is_cms_admin()));

-- Yabancı anahtar indeksleri
create index if not exists cms_entries_updated_by_idx on public.cms_entries (updated_by);
create index if not exists studio_sessions_created_by_idx on public.studio_sessions (created_by);
create index if not exists studio_sessions_entry_id_idx on public.studio_sessions (entry_id);

-- -----------------------------------------------------------------------------
-- 2) Ziyaret sayacı: kötüye kullanım sınırı + saklama süresi
-- -----------------------------------------------------------------------------

create index if not exists page_views_visitor_idx on public.page_views (visitor, created_at desc);

-- Tek bir ziyaretçi dakikada 30'dan, tüm site dakikada 1500'den fazla görüntüleme yazamaz
-- (botlar / betikle doldurma). Gerçek bir kullanıcı bu sınıra yaklaşmaz.
create or replace function public.page_views_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.page_views where visitor = new.visitor and created_at > now() - interval '1 minute') >= 30 then
    raise exception 'rate limit' using errcode = 'P0001';
  end if;
  if (select count(*) from public.page_views where created_at > now() - interval '1 minute') >= 1500 then
    raise exception 'rate limit' using errcode = 'P0001';
  end if;
  new.created_at := now();
  return new;
end;
$$;
revoke execute on function public.page_views_guard() from public, anon, authenticated;
drop trigger if exists page_views_guard on public.page_views;
create trigger page_views_guard before insert on public.page_views for each row execute function public.page_views_guard();

-- Saklama: Analiz en fazla 366 günü gösterir; 400 günden eski ham kayıtlar her gece silinir
create extension if not exists pg_cron;
do $$ begin
  perform cron.unschedule(jobid) from cron.job where jobname = 'page_views_retention';
  perform cron.schedule('page_views_retention', '17 3 * * *', $c$delete from public.page_views where created_at < now() - interval '400 days'$c$);
end $$;

-- -----------------------------------------------------------------------------
-- 3) Stüdyo: parça parça kayıt + token kullanımı
-- -----------------------------------------------------------------------------

-- Tüm oturumu (her sürümün tam HTML'i) her kayıtta yeniden göndermek yerine yalnızca değişen
-- alanları ve tek bir sürümü yazar. RLS geçerlidir (security invoker).
create or replace function public.studio_save(p_id uuid, p_fields jsonb, p_version_index integer default null, p_version jsonb default null)
returns timestamptz
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_at timestamptz;
begin
  update public.studio_sessions s set
    title    = case when p_fields ? 'title' then p_fields->>'title' else s.title end,
    kind     = case when p_fields ? 'kind' then p_fields->>'kind' else s.kind end,
    grade    = case when p_fields ? 'grade' then (p_fields->>'grade')::smallint else s.grade end,
    messages = case when p_fields ? 'messages' then p_fields->'messages' else s.messages end,
    current  = case when p_fields ? 'current' then (p_fields->>'current')::integer else s.current end,
    entry_id = case when p_fields ? 'entry_id' then (p_fields->>'entry_id')::uuid else s.entry_id end,
    versions = case
      when p_version is null then s.versions
      when p_version_index >= jsonb_array_length(s.versions) then s.versions || jsonb_build_array(p_version)
      else jsonb_set(s.versions, array[p_version_index::text], p_version)
    end
  where s.id = p_id
  returning s.updated_at into v_at;
  if v_at is null then
    raise exception 'Çalışma bulunamadı';
  end if;
  return v_at;
end;
$$;
revoke execute on function public.studio_save(uuid, jsonb, integer, jsonb) from public, anon;
grant execute on function public.studio_save(uuid, jsonb, integer, jsonb) to authenticated;

create table if not exists public.studio_usage (
  id               bigint generated always as identity primary key,
  response_id      text unique,
  session_id       uuid references public.studio_sessions (id) on delete set null,
  doc_id           uuid,
  mode             text not null default 'studio',
  model            text,
  effort           text,
  input_tokens     integer not null default 0,
  cached_tokens    integer not null default 0,
  output_tokens    integer not null default 0,
  reasoning_tokens integer not null default 0,
  cost_usd         numeric(12, 6) not null default 0,
  created_by       uuid default auth.uid() references auth.users (id) on delete set null,
  created_at       timestamptz not null default now()
);
create index if not exists studio_usage_time_idx on public.studio_usage (created_at desc);
create index if not exists studio_usage_session_idx on public.studio_usage (session_id);
create index if not exists studio_usage_created_by_idx on public.studio_usage (created_by);
alter table public.studio_usage enable row level security;
drop policy if exists "admins manage usage" on public.studio_usage;
create policy "admins manage usage" on public.studio_usage for all using ((select public.is_cms_admin())) with check ((select public.is_cms_admin()));
grant select, insert, update on public.studio_usage to authenticated;
grant all on public.studio_usage to service_role;

-- -----------------------------------------------------------------------------
-- 4) AI belgeleri: öğrenciye özel ders planı / çalışma kâğıdı ve LGS denemeleri
-- -----------------------------------------------------------------------------

create table if not exists public.ai_docs (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null check (kind in ('plan', 'exam')),
  title      text not null default 'Yeni belge' check (char_length(title) <= 200),
  messages   jsonb not null default '[]'::jsonb,
  doc        jsonb,
  -- Panelin üretim ayarları (sınıf, kazanımlar, soru sayısı, zorluk dağılımı…)
  settings   jsonb not null default '{}'::jsonb,
  -- Yalnızca denemeler: öğrencinin çevrim içi çözebilmesi için yayın bağlantısı
  slug       text unique check (slug is null or slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  published  boolean not null default false,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.ai_docs add column if not exists settings jsonb not null default '{}'::jsonb;
create index if not exists ai_docs_time_idx on public.ai_docs (kind, updated_at desc);
create index if not exists ai_docs_created_by_idx on public.ai_docs (created_by);
drop trigger if exists ai_docs_touch on public.ai_docs;
create trigger ai_docs_touch before update on public.ai_docs for each row execute function public.studio_touch();
alter table public.ai_docs enable row level security;
drop policy if exists "admins manage docs" on public.ai_docs;
create policy "admins manage docs" on public.ai_docs for all using ((select public.is_cms_admin())) with check ((select public.is_cms_admin()));
grant select, insert, update, delete on public.ai_docs to authenticated;
grant all on public.ai_docs to service_role;

do $$ begin
  alter table public.studio_usage add constraint studio_usage_doc_fkey foreign key (doc_id) references public.ai_docs (id) on delete set null;
exception when duplicate_object then null;
end $$;
create index if not exists studio_usage_doc_idx on public.studio_usage (doc_id);

-- Öğrencilerin çevrim içi deneme sonuçları (öğretmen panelde görür)
create table if not exists public.exam_attempts (
  id           bigint generated always as identity primary key,
  doc_id       uuid not null references public.ai_docs (id) on delete cascade,
  student_name text check (char_length(student_name) <= 80),
  answers      jsonb not null,
  correct      integer not null,
  wrong        integer not null,
  blank        integer not null,
  net          numeric(6, 2) not null,
  created_at   timestamptz not null default now()
);
create index if not exists exam_attempts_doc_idx on public.exam_attempts (doc_id, created_at desc);
alter table public.exam_attempts enable row level security;
drop policy if exists "admins read attempts" on public.exam_attempts;
create policy "admins read attempts" on public.exam_attempts for select using ((select public.is_cms_admin()));
drop policy if exists "admins delete attempts" on public.exam_attempts;
create policy "admins delete attempts" on public.exam_attempts for delete using ((select public.is_cms_admin()));
grant select, delete on public.exam_attempts to authenticated;
grant all on public.exam_attempts to service_role;

-- Yayındaki deneme: doğru cevaplar ve çözümler OLMADAN (öğrenci ağ sekmesinden göremesin)
create or replace function public.public_exam(p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'title', d.title,
    'doc', (d.doc - 'questions') || jsonb_build_object('questions', coalesce((
      select jsonb_agg(q - 'answer' - 'explain' order by n)
      from jsonb_array_elements(d.doc -> 'questions') with ordinality as t(q, n)
    ), '[]'::jsonb))
  )
  from public.ai_docs d
  where d.kind = 'exam' and d.published and d.slug = p_slug and d.doc is not null;
$$;

-- Cevapları sunucuda puanlar, denemeyi kaydeder; doğru cevapları ve çözümleri yalnızca teslimden sonra döndürür.
-- LGS kuralı: 3 yanlış 1 doğruyu götürür.
create or replace function public.grade_public_exam(p_slug text, p_answers jsonb, p_name text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_doc   public.ai_docs%rowtype;
  v_qs    jsonb;
  v_n     integer;
  v_c     integer := 0;
  v_w     integer := 0;
  v_b     integer := 0;
  v_out   jsonb := '[]'::jsonb;
  v_given jsonb;
  v_right integer;
  i       integer;
begin
  select * into v_doc from public.ai_docs where kind = 'exam' and published and slug = p_slug;
  if v_doc.id is null then
    raise exception 'Deneme bulunamadı';
  end if;
  if (select count(*) from public.exam_attempts where doc_id = v_doc.id and created_at > now() - interval '1 minute') >= 60 then
    raise exception 'Çok fazla deneme gönderildi, biraz sonra tekrar deneyin.';
  end if;
  v_qs := v_doc.doc -> 'questions';
  v_n := coalesce(jsonb_array_length(v_qs), 0);
  if jsonb_typeof(p_answers) <> 'array' or jsonb_array_length(p_answers) <> v_n then
    raise exception 'Cevap sayısı soru sayısıyla aynı olmalı';
  end if;
  for i in 0 .. v_n - 1 loop
    v_given := p_answers -> i;
    v_right := (v_qs -> i ->> 'answer')::integer;
    if v_given is null or jsonb_typeof(v_given) <> 'number' then
      v_b := v_b + 1;
    elsif (v_given #>> '{}')::integer = v_right then
      v_c := v_c + 1;
    else
      v_w := v_w + 1;
    end if;
    v_out := v_out || jsonb_build_array(jsonb_build_object('answer', v_right, 'explain', v_qs -> i -> 'explain'));
  end loop;
  insert into public.exam_attempts (doc_id, student_name, answers, correct, wrong, blank, net)
  values (v_doc.id, nullif(left(trim(coalesce(p_name, '')), 80), ''), p_answers, v_c, v_w, v_b, round(v_c - v_w / 3.0, 2));
  return jsonb_build_object('key', v_out, 'correct', v_c, 'wrong', v_w, 'blank', v_b, 'net', round(v_c - v_w / 3.0, 2));
end;
$$;
revoke execute on function public.public_exam(text), public.grade_public_exam(text, jsonb, text) from public;
grant execute on function public.public_exam(text), public.grade_public_exam(text, jsonb, text) to anon, authenticated;
