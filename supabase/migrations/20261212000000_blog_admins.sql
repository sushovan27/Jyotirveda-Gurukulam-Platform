-- Only listed admins may write blog posts.
-- Previously "blog_modify_own" let ANY signed-up user insert a post as themselves.

CREATE TABLE IF NOT EXISTS public.admins (
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;

-- Users can only see whether they themselves are admin. No insert/update/delete
-- policies: admins are added from the Supabase dashboard / SQL editor only.
DROP POLICY IF EXISTS "admins_select_own" ON public.admins;
CREATE POLICY "admins_select_own" ON public.admins
  FOR SELECT USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.admins WHERE user_id = auth.uid());
$$;

DROP POLICY IF EXISTS "blog_modify_own" ON public.blog_posts;
DROP POLICY IF EXISTS "blog_admin_write" ON public.blog_posts;
CREATE POLICY "blog_admin_write" ON public.blog_posts
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin() AND author_id = auth.uid());

-- To make yourself admin, run once in the SQL editor:
--   INSERT INTO public.admins (user_id)
--   SELECT id FROM auth.users WHERE email = 'you@example.com';
