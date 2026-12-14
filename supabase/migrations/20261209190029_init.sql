begin;

create schema if not exists wedding_private;
revoke all on schema wedding_private from public, anon, authenticated;
grant usage on schema wedding_private to authenticated;

create table public.weddings (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null default auth.uid() references auth.users(id),
  partner1 text not null check (btrim(partner1) <> ''),
  partner2 text not null check (btrim(partner2) <> ''),
  wedding_date date not null,
  area text not null check (area in ('Delhi', 'Gurugram', 'Noida', 'Ghaziabad', 'Faridabad')),
  created_at timestamptz not null default now()
);

-- Memberships remain after revocation so historical expense payers remain valid.
-- The owner role is derived from weddings.owner_user_id, never client-supplied.
create table public.wedding_members (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  name text not null check (btrim(name) <> ''),
  relation text not null default '',
  is_active boolean not null default true,
  joined_at timestamptz not null default now(),
  unique (wedding_id, user_id),
  unique (wedding_id, id)
);

create index wedding_members_active_user_idx
  on public.wedding_members(user_id, wedding_id) where is_active;

create table public.wedding_invitations (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  email text not null check (
    email = lower(btrim(email)) and position('@' in email) > 1
  ),
  name text not null check (btrim(name) <> ''),
  relation text not null default '',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  unique (wedding_id, email),
  check (expires_at > created_at)
);

create table public.wedding_functions (
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  function_id text not null check (
    function_id in ('roka', 'haldi', 'mehendi', 'sangeet', 'wedding', 'reception')
  ),
  selected boolean not null default false,
  guests integer not null default 0 check (guests >= 0),
  venue text not null default 'banquet' check (venue in ('banquet', 'farmhouse', 'hotel3', 'hotel5')),
  food text not null default 'veg' check (food in ('veg', 'nonveg')),
  catering_tier text not null default 'mid' check (catering_tier in ('budget', 'mid', 'premium')),
  primary key (wedding_id, function_id)
);

create table public.wedding_category_tiers (
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  category_id text not null check (
    category_id in ('decor', 'photo', 'attire', 'jewellery', 'invites', 'guests', 'music')
  ),
  tier text not null default 'none' check (tier in ('none', 'budget', 'mid', 'premium')),
  primary key (wedding_id, category_id)
);

-- One immutable current snapshot. Deleting it is the owner's "unlock" action.
-- Amounts are INR, submitted from the existing estimator, not live recalculations.
create table public.wedding_budgets (
  wedding_id uuid primary key references public.weddings(id) on delete cascade,
  venue numeric(14, 2) not null check (venue >= 0),
  catering numeric(14, 2) not null check (catering >= 0),
  decor numeric(14, 2) not null check (decor >= 0),
  photo numeric(14, 2) not null check (photo >= 0),
  attire numeric(14, 2) not null check (attire >= 0),
  jewellery numeric(14, 2) not null check (jewellery >= 0),
  invites numeric(14, 2) not null check (invites >= 0),
  guests numeric(14, 2) not null check (guests >= 0),
  music numeric(14, 2) not null check (music >= 0),
  total numeric(15, 2) generated always as (
    venue + catering + decor + photo + attire + jewellery + invites + guests + music
  ) stored,
  approved_by uuid not null default auth.uid() references auth.users(id),
  approved_at timestamptz not null default now()
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  category_id text not null check (
    category_id in ('venue', 'catering', 'decor', 'photo', 'attire', 'jewellery', 'invites', 'guests', 'music')
  ),
  -- "general" is Overall, not a separately planned function.
  function_id text not null default 'general' check (
    function_id in ('roka', 'haldi', 'mehendi', 'sangeet', 'wedding', 'reception', 'general')
  ),
  vendor text not null check (btrim(vendor) <> ''),
  description text not null default '',
  agreed numeric(14, 2) not null check (agreed > 0),
  paid numeric(14, 2) not null default 0 check (paid >= 0 and paid <= agreed),
  payment_date date,
  paid_by uuid not null,
  notes text not null default '',
  created_at timestamptz not null default now(),
  foreign key (wedding_id, paid_by) references public.wedding_members(wedding_id, id)
);

create index expenses_wedding_category_idx on public.expenses(wedding_id, category_id);
create index expenses_wedding_function_idx on public.expenses(wedding_id, function_id);
create index expenses_payer_idx on public.expenses(wedding_id, paid_by);

-- Definer helpers avoid recursive membership RLS; keep this schema out of the API.
create function wedding_private.is_owner(p_wedding_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.weddings
    where id = p_wedding_id and owner_user_id = (select auth.uid())
  );
$$;

create function wedding_private.is_member(p_wedding_id uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select wedding_private.is_owner(p_wedding_id) or exists (
    select 1 from public.wedding_members
    where wedding_id = p_wedding_id
      and user_id = (select auth.uid()) and is_active
  );
$$;

create function wedding_private.initialize_wedding()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.wedding_members(wedding_id, user_id, name)
  values (new.id, new.owner_user_id, 'Owner');

  insert into public.wedding_functions(wedding_id, function_id)
  select new.id, unnest(array['roka', 'haldi', 'mehendi', 'sangeet', 'wedding', 'reception']);

  insert into public.wedding_category_tiers(wedding_id, category_id)
  select new.id, unnest(array['decor', 'photo', 'attire', 'jewellery', 'invites', 'guests', 'music']);
  return new;
end;
$$;

create trigger initialize_wedding
after insert on public.weddings
for each row execute function wedding_private.initialize_wedding();

-- Serialize draft edits and approval on the parent row, including concurrent requests.
create function wedding_private.guard_estimate_edit()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  perform 1 from public.weddings where id = new.wedding_id for update;
  if exists (select 1 from public.wedding_budgets where wedding_id = new.wedding_id) then
    raise exception 'Unlock the approved budget before editing the estimate' using errcode = '55000';
  end if;
  return new;
end;
$$;

create trigger guard_function_edit
before update on public.wedding_functions
for each row execute function wedding_private.guard_estimate_edit();

create trigger guard_category_tier_edit
before update on public.wedding_category_tiers
for each row execute function wedding_private.guard_estimate_edit();

create function wedding_private.guard_area_edit()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if new.area is distinct from old.area
    and exists (select 1 from public.wedding_budgets where wedding_id = new.id) then
    raise exception 'Unlock the approved budget before changing the area' using errcode = '55000';
  end if;
  return new;
end;
$$;

create trigger guard_area_edit
before update on public.weddings
for each row execute function wedding_private.guard_area_edit();

create function wedding_private.guard_budget_approval()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform 1 from public.weddings where id = old.wedding_id for update;
    return old;
  end if;

  if not wedding_private.is_owner(new.wedding_id) then
    raise exception 'Only the owner can approve the budget' using errcode = '42501';
  end if;
  perform 1 from public.weddings where id = new.wedding_id for update;
  if not exists (
    select 1 from public.wedding_functions where wedding_id = new.wedding_id and selected
  ) or exists (
    select 1 from public.wedding_functions
    where wedding_id = new.wedding_id and selected and guests = 0
  ) then
    raise exception 'Select at least one function and enter guests for each' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger guard_budget_approval
before insert or delete on public.wedding_budgets
for each row execute function wedding_private.guard_budget_approval();

-- The invitation UUID is delivered out of band. Possessing it alone grants nothing:
-- acceptance also requires the signed-in user's verified email in auth.users.
create function public.accept_wedding_invitation(p_invitation_id uuid)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  invitation public.wedding_invitations%rowtype;
  verified_email text;
  member_id uuid;
begin
  select lower(email) into verified_email
  from auth.users
  where id = (select auth.uid()) and email_confirmed_at is not null;

  select * into invitation from public.wedding_invitations
  where id = p_invitation_id for update;

  if not found or verified_email is null
    or invitation.email <> verified_email
    or invitation.accepted_at is not null or invitation.expires_at <= now() then
    raise exception 'Invitation is invalid, expired, or not for your verified email' using errcode = '42501';
  end if;
  if wedding_private.is_owner(invitation.wedding_id) then
    raise exception 'The owner is already a member' using errcode = '23514';
  end if;

  insert into public.wedding_members(wedding_id, user_id, name, relation)
  values (invitation.wedding_id, auth.uid(), invitation.name, invitation.relation)
  on conflict (wedding_id, user_id) do update
    set is_active = true, name = excluded.name, relation = excluded.relation
  returning id into member_id;

  update public.wedding_invitations set accepted_at = now() where id = invitation.id;
  return member_id;
end;
$$;

create function public.revoke_wedding_contributor(p_wedding_id uuid, p_member_id uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if not wedding_private.is_owner(p_wedding_id) then
    raise exception 'Only the owner can revoke contributors' using errcode = '42501';
  end if;

  update public.wedding_members
  set is_active = false
  where wedding_id = p_wedding_id and id = p_member_id
    and user_id <> (select auth.uid()) and is_active;
  if not found then
    raise exception 'Active contributor not found' using errcode = 'P0002';
  end if;
end;
$$;

alter table public.weddings enable row level security;
alter table public.wedding_members enable row level security;
alter table public.wedding_invitations enable row level security;
alter table public.wedding_functions enable row level security;
alter table public.wedding_category_tiers enable row level security;
alter table public.wedding_budgets enable row level security;
alter table public.expenses enable row level security;

create policy weddings_select on public.weddings for select to authenticated
  using (owner_user_id = (select auth.uid()) or wedding_private.is_member(id));
create policy weddings_insert on public.weddings for insert to authenticated
  with check (owner_user_id = (select auth.uid()));
create policy weddings_update on public.weddings for update to authenticated
  using (wedding_private.is_member(id))
  with check (wedding_private.is_member(id));
create policy weddings_delete on public.weddings for delete to authenticated
  using (wedding_private.is_owner(id));

create policy members_select on public.wedding_members for select to authenticated
  using (wedding_private.is_member(wedding_id));
create policy members_update on public.wedding_members for update to authenticated
  using (wedding_private.is_owner(wedding_id))
  with check (wedding_private.is_owner(wedding_id));

create policy invitations_select on public.wedding_invitations for select to authenticated
  using (wedding_private.is_owner(wedding_id));
create policy invitations_insert on public.wedding_invitations for insert to authenticated
  with check (wedding_private.is_owner(wedding_id));
create policy invitations_delete on public.wedding_invitations for delete to authenticated
  using (wedding_private.is_owner(wedding_id));

create policy functions_select on public.wedding_functions for select to authenticated
  using (wedding_private.is_member(wedding_id));
create policy functions_update on public.wedding_functions for update to authenticated
  using (wedding_private.is_member(wedding_id))
  with check (wedding_private.is_member(wedding_id));

create policy category_tiers_select on public.wedding_category_tiers for select to authenticated
  using (wedding_private.is_member(wedding_id));
create policy category_tiers_update on public.wedding_category_tiers for update to authenticated
  using (wedding_private.is_member(wedding_id))
  with check (wedding_private.is_member(wedding_id));

create policy budgets_select on public.wedding_budgets for select to authenticated
  using (wedding_private.is_member(wedding_id));
create policy budgets_insert on public.wedding_budgets for insert to authenticated
  with check (wedding_private.is_owner(wedding_id) and approved_by = (select auth.uid()));
create policy budgets_delete on public.wedding_budgets for delete to authenticated
  using (wedding_private.is_owner(wedding_id));

create policy expenses_select on public.expenses for select to authenticated
  using (wedding_private.is_member(wedding_id));
create policy expenses_insert on public.expenses for insert to authenticated
  with check (wedding_private.is_member(wedding_id));
create policy expenses_update on public.expenses for update to authenticated
  using (wedding_private.is_member(wedding_id))
  with check (wedding_private.is_member(wedding_id));
create policy expenses_delete on public.expenses for delete to authenticated
  using (wedding_private.is_member(wedding_id));

-- Reset Supabase's default grants. Column grants protect ownership, tenant IDs,
-- membership activation, and approval metadata even for authorized members.
revoke all on public.weddings, public.wedding_members, public.wedding_invitations,
  public.wedding_functions, public.wedding_category_tiers, public.wedding_budgets,
  public.expenses from public, anon, authenticated;

grant select, delete on public.weddings to authenticated;
grant insert (partner1, partner2, wedding_date, area) on public.weddings to authenticated;
grant update (partner1, partner2, wedding_date, area) on public.weddings to authenticated;
grant select on public.wedding_members to authenticated;
grant update (name, relation) on public.wedding_members to authenticated;
grant select, delete on public.wedding_invitations to authenticated;
grant insert (wedding_id, email, name, relation, expires_at) on public.wedding_invitations to authenticated;
grant select on public.wedding_functions, public.wedding_category_tiers to authenticated;
grant update (selected, guests, venue, food, catering_tier) on public.wedding_functions to authenticated;
grant update (tier) on public.wedding_category_tiers to authenticated;
grant select, delete on public.wedding_budgets to authenticated;
grant insert (wedding_id, venue, catering, decor, photo, attire, jewellery, invites, guests, music)
  on public.wedding_budgets to authenticated;
grant select, delete on public.expenses to authenticated;
grant insert (wedding_id, category_id, function_id, vendor, description, agreed, paid, payment_date, paid_by, notes)
  on public.expenses to authenticated;
grant update (category_id, function_id, vendor, description, agreed, paid, payment_date, paid_by, notes)
  on public.expenses to authenticated;

revoke all on function wedding_private.is_owner(uuid), wedding_private.is_member(uuid),
  wedding_private.initialize_wedding(), wedding_private.guard_estimate_edit(),
  wedding_private.guard_area_edit(), wedding_private.guard_budget_approval(),
  public.accept_wedding_invitation(uuid), public.revoke_wedding_contributor(uuid, uuid)
  from public, anon, authenticated;
grant execute on function wedding_private.is_owner(uuid), wedding_private.is_member(uuid),
  public.accept_wedding_invitation(uuid), public.revoke_wedding_contributor(uuid, uuid)
  to authenticated;

commit;
