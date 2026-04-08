DO $$ BEGIN
  ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'super_admin';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'moderator';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'server_manager';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'banner_manager';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE OR REPLACE FUNCTION public.billing_seed_products()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  affected integer := 0;
BEGIN
  IF auth.uid() IS NULL OR NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin')) THEN
    RAISE EXCEPTION 'Not allowed';
  END IF;

  INSERT INTO public.billing_products (code, name, description, type, price, currency, duration_value, duration_unit, metadata, is_active)
  VALUES
    ('vip-7d', 'VIP 7 Days', 'VIP access for 7 days with queue priority, exclusive skins, and custom tag.', 'vip', 5000, 'MNT', 7, 'days', '{"benefits":["Queue priority","VIP tag in-game","Access VIP skins","Reserved slots"]}'::jsonb, true),
    ('vip-30d', 'VIP 30 Days', 'Full month VIP with all benefits. Best value for regular players.', 'vip', 15000, 'MNT', 30, 'days', '{"benefits":["Queue priority","VIP tag in-game","Access VIP skins","Reserved slots","Custom sprays","Bonus coins"],"popular":true}'::jsonb, true),
    ('vip-90d', 'VIP 90 Days', '3-month VIP subscription at a discounted rate.', 'vip', 35000, 'MNT', 90, 'days', '{"benefits":["All 30-day benefits","Exclusive gold tag","Priority support","Early event access","Monthly bonus coins"]}'::jsonb, true),
    ('srv-1h', 'Private Server 1 Hour', 'Rent a private CS2 server for 1 hour.', 'server_rental', 3000, 'MNT', 1, 'hours', '{"benefits":["Full admin control","Password protection","Custom map rotation"]}'::jsonb, true),
    ('srv-3h', 'Private Server 3 Hours', 'Extended 3-hour rental perfect for scrims and team practice.', 'server_rental', 7000, 'MNT', 3, 'hours', '{"benefits":["Full admin control","Password protection","Custom map rotation","GOTV recording"],"popular":true}'::jsonb, true),
    ('srv-5h', 'Private Server 5 Hours', '5-hour rental for longer sessions.', 'server_rental', 10000, 'MNT', 5, 'hours', '{"benefits":["Full admin control","Password protection","Custom settings","GOTV recording","Priority support"]}'::jsonb, true),
    ('srv-1d', 'Private Server 1 Day', 'Full 24-hour server access for events.', 'server_rental', 20000, 'MNT', 24, 'hours', '{"benefits":["Everything in 5h","Dedicated resources","Custom plugins"]}'::jsonb, true),
    ('tourney-solo', 'Solo Tournament Entry', 'Register for the next solo/1v1 tournament.', 'tournament', 5000, 'MNT', NULL, NULL, '{"benefits":["Tournament entry","Prize pool share","Ranked placement"]}'::jsonb, true),
    ('tourney-team', 'Team Tournament Entry', 'Register your team of 5 for the upcoming 5v5 tournament.', 'tournament', 20000, 'MNT', NULL, NULL, '{"benefits":["Team entry (5 players)","Prize pool share","Custom team banner","GOTV coverage"]}'::jsonb, true),
    ('topup-5k', '5,000₮ Coins', 'Add 5,000₮ to your wallet balance.', 'topup', 5000, 'MNT', NULL, NULL, '{"bonus_amount":0}'::jsonb, true),
    ('topup-10k', '10,000₮ Coins', 'Add 10,000₮ to your wallet. +500₮ bonus!', 'topup', 10000, 'MNT', NULL, NULL, '{"bonus_amount":500,"popular":true}'::jsonb, true),
    ('topup-25k', '25,000₮ Coins', 'Add 25,000₮ to your wallet. +2,000₮ bonus!', 'topup', 25000, 'MNT', NULL, NULL, '{"bonus_amount":2000,"popular":true}'::jsonb, true),
    ('topup-50k', '50,000₮ Coins', 'Add 50,000₮ to your wallet. +5,000₮ bonus!', 'topup', 50000, 'MNT', NULL, NULL, '{"bonus_amount":5000}'::jsonb, true),
    ('unlock-knife-7d', 'Knife Pack Access (7 Days)', 'Unlock all knife skins for 7 days.', 'premium_unlock', 8000, 'MNT', 7, 'days', '{"benefits":["All knife skins","Unlimited switching"]}'::jsonb, true),
    ('unlock-glove-7d', 'Glove Pack Access (7 Days)', 'Unlock all glove skins for 7 days.', 'premium_unlock', 8000, 'MNT', 7, 'days', '{"benefits":["All glove skins","Unlimited switching"]}'::jsonb, true),
    ('unlock-full-30d', 'Full Skin Pack (30 Days)', 'Access all skins including knives, gloves, and agents for 30 days.', 'premium_unlock', 25000, 'MNT', 30, 'days', '{"benefits":["All weapon skins","All knives","All gloves","All agents"],"popular":true}'::jsonb, true)
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    type = EXCLUDED.type,
    price = EXCLUDED.price,
    currency = EXCLUDED.currency,
    duration_value = EXCLUDED.duration_value,
    duration_unit = EXCLUDED.duration_unit,
    metadata = EXCLUDED.metadata,
    is_active = EXCLUDED.is_active,
    updated_at = now();

  GET DIAGNOSTICS affected = ROW_COUNT;
  RETURN affected;
END;
$$;

CREATE OR REPLACE FUNCTION public.billing_apply_order_effects(p_order_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.billing_orders%ROWTYPE;
  v_product public.billing_products%ROWTYPE;
  v_snapshot jsonb := '{}'::jsonb;
  v_product_metadata jsonb := '{}'::jsonb;
  v_type text;
  v_code text;
  v_name text;
  v_duration_value integer;
  v_duration_unit text;
  v_bonus numeric := 0;
  v_wallet_before numeric := 0;
  v_wallet_after numeric := 0;
  v_expires_at timestamptz;
  v_profile public.profiles%ROWTYPE;
BEGIN
  SELECT * INTO v_order FROM public.billing_orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order.status = 'paid' AND v_order.paid_at IS NOT NULL THEN
    RETURN jsonb_build_object('order_id', v_order.id, 'status', v_order.status);
  END IF;

  IF v_order.product_id IS NOT NULL THEN
    SELECT * INTO v_product FROM public.billing_products WHERE id = v_order.product_id;
  END IF;

  v_snapshot := COALESCE(v_order.metadata -> 'product_snapshot', '{}'::jsonb);
  v_product_metadata := COALESCE(v_order.metadata -> 'product_metadata', '{}'::jsonb);
  v_type := COALESCE(v_product.type::text, v_snapshot ->> 'type', 'custom');
  v_code := COALESCE(v_product.code, v_snapshot ->> 'code', 'custom');
  v_name := COALESCE(v_product.name, v_snapshot ->> 'name', 'Custom Product');
  v_duration_value := COALESCE(v_product.duration_value, NULLIF(v_snapshot ->> 'duration_value', '')::integer);
  v_duration_unit := COALESCE(v_product.duration_unit, NULLIF(v_snapshot ->> 'duration_unit', ''));

  IF v_duration_value IS NOT NULL THEN
    v_expires_at := CASE
      WHEN v_duration_unit = 'days' THEN now() + make_interval(days => v_duration_value)
      WHEN v_duration_unit = 'hours' THEN now() + make_interval(hours => v_duration_value)
      ELSE now() + make_interval(days => v_duration_value)
    END;
  END IF;

  UPDATE public.billing_orders
  SET status = 'paid', paid_at = COALESCE(paid_at, now()), updated_at = now()
  WHERE id = v_order.id;

  IF v_order.promo_code IS NOT NULL THEN
    UPDATE public.promo_codes
    SET used_count = used_count + 1
    WHERE code = upper(v_order.promo_code);
  END IF;

  IF v_type = 'vip' THEN
    INSERT INTO public.user_entitlements (user_id, entitlement_type, source_order_id, status, starts_at, ends_at, metadata)
    VALUES (v_order.user_id, 'vip_membership', v_order.id, 'active', now(), v_expires_at, jsonb_build_object('product_code', v_code, 'product_name', v_name))
    ON CONFLICT DO NOTHING;

    INSERT INTO public.user_roles (user_id, role)
    VALUES (v_order.user_id, 'vip')
    ON CONFLICT (user_id, role) DO NOTHING;

    SELECT * INTO v_profile FROM public.profiles WHERE user_id = v_order.user_id;
    IF v_profile.steam_id IS NOT NULL THEN
      UPDATE public.vip_users
      SET expires_at = COALESCE(v_expires_at, expires_at),
          player_name = COALESCE(v_profile.username, player_name),
          avatar = COALESCE(v_profile.avatar_url, avatar),
          tier = CASE WHEN v_duration_value >= 90 THEN 'gold' WHEN v_duration_value >= 30 THEN 'silver' ELSE 'bronze' END
      WHERE steam_id = v_profile.steam_id;

      IF NOT FOUND THEN
        INSERT INTO public.vip_users (steam_id, player_name, avatar, tier, expires_at)
        VALUES (
          v_profile.steam_id,
          COALESCE(v_profile.username, 'VIP Player'),
          v_profile.avatar_url,
          CASE WHEN v_duration_value >= 90 THEN 'gold' WHEN v_duration_value >= 30 THEN 'silver' ELSE 'bronze' END,
          COALESCE(v_expires_at, now() + interval '7 days')
        );
      END IF;
    END IF;

  ELSIF v_type = 'server_rental' THEN
    INSERT INTO public.user_entitlements (user_id, entitlement_type, source_order_id, status, starts_at, ends_at, metadata)
    VALUES (v_order.user_id, 'server_rental', v_order.id, 'active', now(), v_expires_at, jsonb_build_object('product_code', v_code, 'product_name', v_name))
    ON CONFLICT DO NOTHING;

    INSERT INTO public.rentals (user_id, server_name, duration, price, status, expires_at)
    VALUES (v_order.user_id, v_name, COALESCE(v_duration_value, 1), v_order.total_amount, 'active', COALESCE(v_expires_at, now() + interval '1 hour'));

  ELSIF v_type = 'topup' THEN
    INSERT INTO public.wallet_accounts (user_id, balance) VALUES (v_order.user_id, 0)
    ON CONFLICT (user_id) DO NOTHING;

    SELECT balance INTO v_wallet_before FROM public.wallet_accounts WHERE user_id = v_order.user_id FOR UPDATE;
    v_bonus := COALESCE(NULLIF(v_product_metadata ->> 'bonus_amount', '')::numeric, 0);
    v_wallet_after := v_wallet_before + v_order.total_amount + v_bonus;

    UPDATE public.wallet_accounts SET balance = v_wallet_after, updated_at = now() WHERE user_id = v_order.user_id;

    INSERT INTO public.wallet_transactions (user_id, type, amount, balance_before, balance_after, source_order_id, note)
    VALUES (v_order.user_id, 'topup', v_order.total_amount, v_wallet_before, v_wallet_before + v_order.total_amount, v_order.id, 'Wallet top-up');

    IF v_bonus > 0 THEN
      INSERT INTO public.wallet_transactions (user_id, type, amount, balance_before, balance_after, source_order_id, note)
      VALUES (v_order.user_id, 'bonus', v_bonus, v_wallet_before + v_order.total_amount, v_wallet_after, v_order.id, 'Top-up bonus');
    END IF;

  ELSIF v_type = 'premium_unlock' THEN
    INSERT INTO public.user_entitlements (user_id, entitlement_type, source_order_id, status, starts_at, ends_at, metadata)
    VALUES (v_order.user_id, 'premium_unlock', v_order.id, 'active', now(), v_expires_at, jsonb_build_object('product_code', v_code, 'product_name', v_name))
    ON CONFLICT DO NOTHING;

  ELSIF v_type = 'tournament' THEN
    INSERT INTO public.user_entitlements (user_id, entitlement_type, source_order_id, status, starts_at, ends_at, metadata)
    VALUES (v_order.user_id, 'tournament_entry', v_order.id, 'active', now(), v_expires_at, jsonb_build_object('product_code', v_code, 'product_name', v_name))
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN jsonb_build_object(
    'order_id', v_order.id,
    'status', 'paid',
    'entitlement_type', v_type,
    'expires_at', v_expires_at,
    'wallet_balance', CASE WHEN v_type = 'topup' THEN v_wallet_after ELSE NULL END
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.billing_create_payment_session(p_order_id uuid, p_gateway text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.billing_orders%ROWTYPE;
  v_payment public.billing_payments%ROWTYPE;
  v_invoice text;
  v_expires_at timestamptz;
  v_payload jsonb;
BEGIN
  SELECT * INTO v_order FROM public.billing_orders WHERE id = p_order_id AND user_id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order.status = 'paid' THEN
    RETURN jsonb_build_object('order_id', v_order.id, 'status', 'paid', 'gateway', p_gateway);
  END IF;

  IF COALESCE(v_order.total_amount, 0) <= 0 THEN
    INSERT INTO public.billing_payments (order_id, gateway, status, response_payload)
    VALUES (v_order.id, COALESCE(p_gateway, 'free'), 'success', jsonb_build_object('instructions', 'Free order auto-completed'));
    RETURN public.billing_apply_order_effects(v_order.id) || jsonb_build_object('gateway', COALESCE(p_gateway, 'free'));
  END IF;

  v_invoice := 'PAY-' || upper(substr(md5(v_order.id::text || now()::text), 1, 12));
  v_expires_at := COALESCE(v_order.expires_at, now() + interval '30 minutes');
  v_payload := jsonb_build_object(
    'gateway_invoice_id', v_invoice,
    'reference', COALESCE(v_order.reference_no, v_invoice),
    'expires_at', v_expires_at,
    'instructions', CASE
      WHEN p_gateway = 'qpay' THEN 'Use this invoice/reference with your QPay flow or webhook integration.'
      WHEN p_gateway = 'bank_card' THEN 'Redirect this order to your card processor and mark it paid on callback.'
      ELSE 'Manual transfer created. Admin can mark as paid after confirmation.'
    END,
    'qr_text', CASE WHEN p_gateway = 'qpay' THEN 'MGA|' || COALESCE(v_order.reference_no, v_invoice) || '|' || v_order.total_amount::text ELSE NULL END
  );

  INSERT INTO public.billing_payments (order_id, gateway, gateway_invoice_id, status, request_payload, response_payload)
  VALUES (v_order.id, p_gateway, v_invoice, 'pending', jsonb_build_object('order_id', v_order.id, 'amount', v_order.total_amount), v_payload)
  RETURNING * INTO v_payment;

  UPDATE public.billing_orders SET expires_at = v_expires_at, updated_at = now() WHERE id = v_order.id;

  RETURN jsonb_build_object(
    'order_id', v_order.id,
    'payment_id', v_payment.id,
    'gateway', p_gateway,
    'status', 'pending',
    'gateway_invoice_id', v_invoice,
    'expires_at', v_expires_at,
    'instructions', v_payload ->> 'instructions',
    'qr_text', v_payload ->> 'qr_text'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.billing_process_balance_payment(p_order_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.billing_orders%ROWTYPE;
  v_wallet_before numeric := 0;
  v_wallet_after numeric := 0;
  v_product_type text;
  v_snapshot jsonb := '{}'::jsonb;
  v_payment public.billing_payments%ROWTYPE;
BEGIN
  SELECT * INTO v_order FROM public.billing_orders WHERE id = p_order_id AND user_id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order.status = 'paid' THEN
    RETURN jsonb_build_object('order_id', v_order.id, 'status', 'paid', 'gateway', 'balance');
  END IF;

  IF v_order.payment_method IS DISTINCT FROM 'balance' THEN
    RAISE EXCEPTION 'Order is not configured for balance payment';
  END IF;

  v_snapshot := COALESCE(v_order.metadata -> 'product_snapshot', '{}'::jsonb);
  SELECT COALESCE(bp.type::text, v_snapshot ->> 'type', 'custom') INTO v_product_type
  FROM public.billing_orders bo
  LEFT JOIN public.billing_products bp ON bp.id = bo.product_id
  WHERE bo.id = p_order_id;

  IF v_product_type = 'topup' THEN
    RAISE EXCEPTION 'Wallet balance cannot be used to purchase top-up products';
  END IF;

  INSERT INTO public.wallet_accounts (user_id, balance) VALUES (v_order.user_id, 0)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT balance INTO v_wallet_before FROM public.wallet_accounts WHERE user_id = v_order.user_id FOR UPDATE;

  IF v_wallet_before < v_order.total_amount THEN
    RAISE EXCEPTION 'Insufficient wallet balance';
  END IF;

  v_wallet_after := v_wallet_before - v_order.total_amount;
  UPDATE public.wallet_accounts SET balance = v_wallet_after, updated_at = now() WHERE user_id = v_order.user_id;

  INSERT INTO public.wallet_transactions (user_id, type, amount, balance_before, balance_after, source_order_id, note)
  VALUES (v_order.user_id, 'purchase', -v_order.total_amount, v_wallet_before, v_wallet_after, v_order.id, 'Wallet purchase');

  INSERT INTO public.billing_payments (order_id, gateway, gateway_invoice_id, status, response_payload)
  VALUES (v_order.id, 'balance', 'BAL-' || upper(substr(md5(v_order.id::text), 1, 10)), 'success', jsonb_build_object('instructions', 'Wallet payment processed instantly'))
  RETURNING * INTO v_payment;

  RETURN public.billing_apply_order_effects(v_order.id) || jsonb_build_object(
    'gateway', 'balance',
    'payment_id', v_payment.id,
    'status', 'paid',
    'wallet_balance', v_wallet_after
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.billing_admin_mark_order_paid(p_order_id uuid, p_gateway text DEFAULT 'manual')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.billing_orders%ROWTYPE;
  v_payment public.billing_payments%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL OR NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin')) THEN
    RAISE EXCEPTION 'Not allowed';
  END IF;

  SELECT * INTO v_order FROM public.billing_orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order.status = 'paid' THEN
    RETURN jsonb_build_object('order_id', v_order.id, 'status', 'paid', 'gateway', p_gateway);
  END IF;

  INSERT INTO public.billing_payments (order_id, gateway, gateway_invoice_id, status, response_payload)
  VALUES (v_order.id, COALESCE(p_gateway, 'manual'), 'ADM-' || upper(substr(md5(v_order.id::text), 1, 10)), 'success', jsonb_build_object('instructions', 'Marked as paid by admin'))
  RETURNING * INTO v_payment;

  RETURN public.billing_apply_order_effects(v_order.id) || jsonb_build_object(
    'gateway', COALESCE(p_gateway, 'manual'),
    'payment_id', v_payment.id,
    'status', 'paid'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.billing_seed_products() TO authenticated;
GRANT EXECUTE ON FUNCTION public.billing_create_payment_session(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.billing_process_balance_payment(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.billing_admin_mark_order_paid(uuid, text) TO authenticated;
