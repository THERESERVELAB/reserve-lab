-- ════════════════════════════════════════════════════════════════════════
-- FOUNDING 500 — the cap is a database fact, not a UI promise.
--
-- The offer is public: 500 founding memberships at $54.99 once, redeemed
-- with the access code FOUNDER. Everything about that sentence is a
-- liability if the 501st person can pay. So the limit lives here, in
-- Postgres, where no client, no route and no race can step around it:
--
--   1. CAP — seat_number is CHECKed between 1 and 500 and is UNIQUE.
--      Overselling is not a bug that has to be caught; it is an INSERT
--      that the database refuses.
--
--   2. ATOMICITY — seats are handed out inside a transaction-scoped
--      advisory lock, so two simultaneous payments cannot read the same
--      "next free seat". The lock is released when the transaction ends,
--      including when it fails.
--
--   3. IDEMPOTENCY — Stripe retries webhooks. stripe_event_id and
--      stripe_checkout_session_id are both UNIQUE, so a replayed event
--      cannot mint a second seat for the same payment.
--
--   4. SETTLED PAYMENTS ONLY — a row is written when Stripe says the
--      session is paid. Nothing counts a seat as claimed before the money
--      settles, so published availability can never run ahead of reality.
--
-- Remaining availability is read through a SECURITY DEFINER function that
-- returns a count and nothing else: the public can learn how many seats are
-- left without being able to enumerate who holds them.
-- ════════════════════════════════════════════════════════════════════════

create table if not exists public.founding_memberships (
  id uuid primary key default gen_random_uuid(),
  seat_number int not null unique
    constraint founding_seat_within_cap check (seat_number between 1 and 500),
  user_id uuid references auth.users (id) on delete set null,
  email text,
  access_code text not null default 'FOUNDER',

  -- Stripe provenance. Both unique: a replayed webhook is a no-op.
  stripe_event_id text not null unique,
  stripe_checkout_session_id text not null unique,
  stripe_payment_intent_id text,
  amount_total_cents int not null,
  currency text not null default 'usd',

  -- 'claimed' is the only state that consumes availability.
  status text not null default 'claimed'
    constraint founding_status_known check (status in ('claimed', 'refunded', 'revoked')),

  -- Campaign attribution travels on the checkout session's metadata.
  utm_source text,
  utm_medium text,
  utm_campaign text,

  claimed_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists founding_memberships_user_idx
  on public.founding_memberships (user_id);
create index if not exists founding_memberships_status_idx
  on public.founding_memberships (status);

comment on table public.founding_memberships is
  'One row per settled Founding 500 purchase. The 500-seat cap is enforced by the seat_number CHECK and UNIQUE constraints.';

-- ─── Allocation ──────────────────────────────────────────────────────────
-- Called only from the Stripe webhook, after the signature is verified and
-- the session is confirmed paid. Returns the existing row when the event or
-- session has already been recorded, so retries are safe.

create or replace function public.claim_founding_seat(
  p_stripe_event_id text,
  p_stripe_checkout_session_id text,
  p_stripe_payment_intent_id text,
  p_amount_total_cents int,
  p_currency text,
  p_user_id uuid,
  p_email text,
  p_access_code text,
  p_utm_source text default null,
  p_utm_medium text default null,
  p_utm_campaign text default null
)
returns table (seat_number int, already_claimed boolean, seats_remaining int)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing public.founding_memberships;
  v_next int;
  v_claimed int;
begin
  -- Idempotency first, before taking the lock: a retry costs nothing.
  select * into v_existing
    from public.founding_memberships
   where stripe_event_id = p_stripe_event_id
      or stripe_checkout_session_id = p_stripe_checkout_session_id
   limit 1;

  if found then
    select count(*)::int into v_claimed
      from public.founding_memberships where status = 'claimed';
    return query select v_existing.seat_number, true, greatest(500 - v_claimed, 0);
    return;
  end if;

  -- Serialize allocation. Transaction-scoped: released on commit or abort.
  perform pg_advisory_xact_lock(hashtext('reserve.founding_seat_allocation'));

  select count(*)::int into v_claimed
    from public.founding_memberships where status = 'claimed';

  if v_claimed >= 500 then
    raise exception 'founding_sold_out'
      using hint = 'All 500 founding memberships are claimed.';
  end if;

  -- Lowest free seat, so a revoked seat number is never silently reused
  -- by a different person while the original holder still has the number.
  select coalesce(min(s), 1) into v_next
    from generate_series(1, 500) s
   where not exists (
     select 1 from public.founding_memberships f where f.seat_number = s
   );

  insert into public.founding_memberships (
    seat_number, user_id, email, access_code,
    stripe_event_id, stripe_checkout_session_id, stripe_payment_intent_id,
    amount_total_cents, currency,
    utm_source, utm_medium, utm_campaign
  ) values (
    v_next, p_user_id, p_email, coalesce(p_access_code, 'FOUNDER'),
    p_stripe_event_id, p_stripe_checkout_session_id, p_stripe_payment_intent_id,
    p_amount_total_cents, coalesce(p_currency, 'usd'),
    p_utm_source, p_utm_medium, p_utm_campaign
  );

  return query select v_next, false, greatest(500 - (v_claimed + 1), 0);
end;
$$;

-- ─── Published availability ──────────────────────────────────────────────
-- A count, and only a count. This is the single source the landing page may
-- quote: it is derived from settled payments, so it can never be ahead of
-- the truth, and it cannot be used to enumerate members.

create or replace function public.founding_seats_remaining()
returns int
language sql
security definer
set search_path = public
stable
as $$
  select greatest(500 - (select count(*)::int from public.founding_memberships where status = 'claimed'), 0);
$$;

-- ─── Row level security ──────────────────────────────────────────────────

alter table public.founding_memberships enable row level security;

-- A member may read their own founding membership. Nobody reads anyone
-- else's; the service role bypasses RLS for the webhook's writes.
drop policy if exists founding_memberships_self_read on public.founding_memberships;
create policy founding_memberships_self_read
  on public.founding_memberships
  for select
  using (auth.uid() = user_id);

-- No client-side writes at all. Seats are minted by the webhook only.
revoke all on public.founding_memberships from anon, authenticated;
grant select on public.founding_memberships to authenticated;

revoke all on function public.claim_founding_seat(
  text, text, text, int, text, uuid, text, text, text, text, text
) from public, anon, authenticated;

grant execute on function public.founding_seats_remaining() to anon, authenticated;
