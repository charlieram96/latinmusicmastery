-- The Solfeo release uses authored string IDs, not the legacy UUID lesson
-- tables. Its first three lessons are served individually by the application.
-- No generic instrument grants Solfeo and no legacy is_free flag opens a course.
CREATE OR REPLACE FUNCTION public.has_course_access(p_course_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin)
    OR (p_course_id = '12468ffa-f23f-4e89-b2a2-ac28ffec3540' AND EXISTS (
      SELECT 1 FROM public.instrument_subscriptions
      WHERE user_id = auth.uid() AND instrument = 'Solfeo Aplicado'
        AND billing_interval = 'month' AND status = 'active'
        AND nullif(stripe_base_subscription_id, '') IS NOT NULL
        AND base_current_period_end > now()
    ));
$$;

-- Keep the original permissive read policies for authors. A restrictive policy
-- is also required because older installations include rank-based SELECT grants.
CREATE POLICY "Release course item gate" ON public.class_items AS RESTRICTIVE FOR SELECT
  TO anon, authenticated USING (EXISTS (
    SELECT 1 FROM public.classes c JOIN public.course_sections s ON s.id = c.section_id
    WHERE c.id = class_items.class_id AND public.has_course_access(s.course_id)
  ));
CREATE POLICY "Release quiz gate" ON public.quiz_questions AS RESTRICTIVE FOR SELECT
  TO anon, authenticated USING (EXISTS (
    SELECT 1 FROM public.class_items i WHERE i.id = quiz_questions.class_item_id
  ));
CREATE POLICY "Release score section gate" ON public.class_item_score_sections AS RESTRICTIVE FOR SELECT
  TO anon, authenticated USING (EXISTS (
    SELECT 1 FROM public.class_items i WHERE i.id = class_item_score_sections.class_item_id
  ));
CREATE POLICY "Release lesson gate" ON public.lessons AS RESTRICTIVE FOR SELECT
  TO anon, authenticated USING (public.has_course_access(course_id));
CREATE POLICY "Release exercise gate" ON public.exercises AS RESTRICTIVE FOR SELECT
  TO anon, authenticated USING (EXISTS (
    SELECT 1 FROM public.lessons l WHERE l.id = exercises.lesson_id
  ));
ALTER TABLE public.course_modules_legacy ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Release legacy module gate" ON public.course_modules_legacy AS RESTRICTIVE FOR SELECT
  TO anon, authenticated USING (public.has_course_access(course_id));

-- Read private releases only through the server after lesson authorization.
-- A ZIP may contain every quiz in the course, including the answer keys.
INSERT INTO storage.buckets(id, name, public) VALUES ('course-release-media', 'course-release-media', false)
ON CONFLICT (id) DO UPDATE SET public = false;
CREATE POLICY "Server reads private course releases" ON storage.objects AS RESTRICTIVE FOR SELECT
  TO anon, authenticated USING (
    bucket_id <> 'course-release-media' AND
    NOT (bucket_id = 'playsense-studio-scores' AND name LIKE 'releases/%')
  );

-- Profile self-service edits must not allow a learner to become an author.
CREATE OR REPLACE FUNCTION public.protect_course_admin() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') AND NEW.is_admin IS TRUE
     AND (TG_OP = 'INSERT' OR OLD.is_admin IS NOT TRUE)
     AND NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin) THEN
    RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER protect_course_admin BEFORE INSERT OR UPDATE OF is_admin ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.protect_course_admin();

CREATE UNIQUE INDEX solfeo_stripe_subscription_unique
  ON public.instrument_subscriptions(stripe_base_subscription_id)
  WHERE instrument = 'Solfeo Aplicado' AND stripe_base_subscription_id IS NOT NULL;

-- Keep the current entitlement fast to read while retaining prior subscriptions,
-- renewals and status changes. Duplicate webhook deliveries add no history.
CREATE TABLE public.solfeo_subscription_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  stripe_subscription_id text NOT NULL,
  status text NOT NULL,
  period_end timestamptz,
  cancel_at_period_end boolean NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX solfeo_subscription_history_user
  ON public.solfeo_subscription_history(user_id, recorded_at DESC);
ALTER TABLE public.solfeo_subscription_history ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.solfeo_subscription_history TO authenticated;
CREATE POLICY "Administrators read Solfeo billing history"
  ON public.solfeo_subscription_history FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin));

CREATE OR REPLACE FUNCTION public.record_solfeo_subscription() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND
     (OLD.stripe_base_subscription_id, OLD.status, OLD.base_current_period_end, OLD.cancel_at_period_end)
      IS NOT DISTINCT FROM
     (NEW.stripe_base_subscription_id, NEW.status, NEW.base_current_period_end, NEW.cancel_at_period_end)
  THEN RETURN NEW;
  END IF;
  INSERT INTO public.solfeo_subscription_history
    (user_id, stripe_subscription_id, status, period_end, cancel_at_period_end)
    VALUES (NEW.user_id, NEW.stripe_base_subscription_id, NEW.status, NEW.base_current_period_end, NEW.cancel_at_period_end);
  RETURN NEW;
END;
$$;
CREATE TRIGGER record_solfeo_subscription AFTER INSERT OR UPDATE ON public.instrument_subscriptions
FOR EACH ROW WHEN (NEW.instrument = 'Solfeo Aplicado' AND NEW.stripe_base_subscription_id IS NOT NULL)
EXECUTE FUNCTION public.record_solfeo_subscription();
