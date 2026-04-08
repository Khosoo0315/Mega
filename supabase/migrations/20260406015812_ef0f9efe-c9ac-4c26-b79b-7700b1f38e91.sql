
-- Clear the manually-entered steam_id from the email-based khosbayar profile
-- so the Steam-linked sTaTic.x profile can claim it
UPDATE public.profiles 
SET steam_id = NULL 
WHERE user_id = '4a01348c-4eaf-4fbe-aab8-7fa5e5632055' 
  AND steam_id = '76561198439504711';

-- Now set the correct steam_id on the Steam-linked profile
UPDATE public.profiles 
SET steam_id = '76561198439504711',
    updated_at = now()
WHERE user_id = '7a1b01f7-075e-40cc-ab7d-92ed4a7071a6';
