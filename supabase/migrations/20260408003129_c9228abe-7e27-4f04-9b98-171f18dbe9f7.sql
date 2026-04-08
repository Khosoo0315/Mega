
-- Trigger to enforce safe defaults on billing_orders INSERT
CREATE OR REPLACE FUNCTION public.enforce_order_defaults()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_product_price numeric;
BEGIN
  -- Always force pending status on insert
  NEW.status := 'pending';
  NEW.paid_at := NULL;

  -- Validate and enforce product price
  IF NEW.product_id IS NOT NULL THEN
    SELECT price INTO v_product_price FROM public.billing_products WHERE id = NEW.product_id AND is_active = true;
    IF v_product_price IS NULL THEN
      RAISE EXCEPTION 'Invalid or inactive product';
    END IF;
    NEW.amount := v_product_price * NEW.quantity;
  END IF;

  -- Recalculate total
  NEW.discount_amount := GREATEST(COALESCE(NEW.discount_amount, 0), 0);
  NEW.total_amount := GREATEST(NEW.amount - NEW.discount_amount, 0);

  RETURN NEW;
END;
$$;

CREATE TRIGGER enforce_order_defaults_trigger
  BEFORE INSERT ON public.billing_orders
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_order_defaults();

-- Trigger to enforce safe defaults on rentals INSERT
CREATE OR REPLACE FUNCTION public.enforce_rental_defaults()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.status := 'pending';
  RETURN NEW;
END;
$$;

CREATE TRIGGER enforce_rental_defaults_trigger
  BEFORE INSERT ON public.rentals
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_rental_defaults();
