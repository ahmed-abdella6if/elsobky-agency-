-- الخدمات الجديدة: مصري وأجنبي، وقسم الإعلانات الممولة اللي بيفتح الواتساب على طول.
-- شغّله بعد ملف 20261231000001_init.sql. لو اتشغل تاني مش هيغيّر الأسعار ولا الخدمات اللي عدلتها.
begin;

alter table public.service_types add column if not exists direct_whatsapp boolean not null default false;

-- لو الخدمة على اسم القسم (زي "مشاهدات")، الاسم بيتكتب مرة واحدة في الطلب
create or replace function public.place_order(p_ref text, p_service_id bigint, p_link text, p_quantity int)
returns void language plpgsql security definer set search_path = '' as $$
declare
  s record;
  h json := nullif(current_setting('request.headers', true), '')::json;
  v_hash text := md5(coalesce(h ->> 'cf-connecting-ip', h ->> 'x-forwarded-for', 'unknown'));
begin
  select sv.id, sv.price, sv.min_qty, sv.max_qty,
         ty.name_ar || ' ' || pl.name_ar || case when sv.name_ar = ty.name_ar then '' else ': ' || sv.name_ar end as full_name
    into s
    from public.services sv
    join public.service_types ty on ty.id = sv.type_id
    join public.platforms pl on pl.id = ty.platform_id
   where sv.id = p_service_id and sv.is_active and ty.is_active and pl.is_active;
  if not found then raise exception 'SERVICE_NOT_AVAILABLE'; end if;
  if p_quantity is null or p_quantity < s.min_qty or p_quantity > s.max_qty then
    raise exception 'INVALID_QUANTITY';
  end if;

  -- حماية من الإغراق: حد لكل زائر، وحد عام للموقع كله
  if (select count(*) from public.orders where client_hash = v_hash and created_at > now() - interval '10 minutes') >= 15
     or (select count(*) from public.orders where created_at > now() - interval '1 hour') >= 500 then
    raise exception 'TOO_MANY_REQUESTS';
  end if;

  insert into public.orders (ref, service_id, service_name, link, quantity, unit_price, total, client_hash)
  values (p_ref, s.id, s.full_name, btrim(p_link), p_quantity, s.price, round(s.price * p_quantity / 1000, 2), v_hash);
end $$;

do $catalog$
begin
if exists (select 1 from public.service_types where platform_id = 'facebook' and slug = 'ads') then return; end if;

-- الخدمات التجريبية القديمة. أي خدمة اتضافت من الداشبورد بتفضل مكانها.
delete from public.services where id between 101 and 124 and id <> 114;
delete from public.service_types t where t.platform_id = 'tiktok' and t.slug = 'package'
  and not exists (select 1 from public.services s where s.type_id = t.id);
update public.services set name_ar = 'أعضاء', name_en = 'Members', refill_days = 0, speed = '', avg_minutes = null, is_featured = false where id = 114;

update public.platforms set
  sort_order = array_position(array['instagram', 'tiktok', 'facebook', 'youtube', 'telegram', 'snapchat'], id),
  is_active  = id in ('instagram', 'tiktok', 'facebook', 'youtube')
where id in ('instagram', 'tiktok', 'facebook', 'youtube', 'telegram', 'snapchat');

insert into public.service_types (platform_id, slug, icon, name_ar, name_en, link_label_ar, link_label_en, link_example, sort_order, direct_whatsapp) values
  ('instagram', 'followers', 'followers', 'متابعين', 'Followers', 'رابط الحساب', 'Profile link', 'https://www.instagram.com/name', 1, false),
  ('instagram', 'likes', 'likes', 'لايكات', 'Likes', 'رابط البوست أو الريل', 'Post or reel link', 'https://www.instagram.com/p/123', 2, false),
  ('instagram', 'views', 'views', 'مشاهدات', 'Views', 'رابط البوست أو الريل', 'Post or reel link', 'https://www.instagram.com/p/123', 3, false),
  ('instagram', 'shares', 'shares', 'مشاركات', 'Shares', 'رابط البوست أو الريل', 'Post or reel link', 'https://www.instagram.com/p/123', 4, false),
  ('tiktok', 'followers', 'followers', 'متابعين', 'Followers', 'رابط الحساب', 'Profile link', 'https://www.tiktok.com/@name', 5, false),
  ('tiktok', 'likes', 'likes', 'لايكات', 'Likes', 'رابط الفيديو', 'Video link', 'https://www.tiktok.com/@name/video/123', 6, false),
  ('tiktok', 'views', 'views', 'مشاهدات', 'Views', 'رابط الفيديو', 'Video link', 'https://www.tiktok.com/@name/video/123', 7, false),
  ('tiktok', 'saves', 'saves', 'حفظ', 'Saves', 'رابط الفيديو', 'Video link', 'https://www.tiktok.com/@name/video/123', 8, false),
  ('tiktok', 'shares', 'shares', 'مشاركات', 'Shares', 'رابط الفيديو', 'Video link', 'https://www.tiktok.com/@name/video/123', 9, false),
  ('tiktok', 'coins', 'coins', 'عملات', 'Coins', 'رابط الحساب', 'Profile link', 'https://www.tiktok.com/@name', 10, false),
  ('facebook', 'followers', 'followers', 'متابعين', 'Followers', 'رابط الصفحة أو الحساب', 'Page or profile link', 'https://www.facebook.com/page', 11, false),
  ('facebook', 'likes', 'likes', 'لايكات', 'Likes', 'رابط البوست أو الفيديو', 'Post or video link', 'https://www.facebook.com/page/posts/123', 12, false),
  ('facebook', 'views', 'views', 'مشاهدات', 'Views', 'رابط البوست أو الفيديو', 'Post or video link', 'https://www.facebook.com/page/posts/123', 13, false),
  ('facebook', 'shares', 'shares', 'مشاركات', 'Shares', 'رابط البوست أو الفيديو', 'Post or video link', 'https://www.facebook.com/page/posts/123', 14, false),
  ('facebook', 'members', 'members', 'أعضاء جروب', 'Group members', 'رابط الجروب', 'Group link', 'https://www.facebook.com/groups/123', 15, false),
  ('facebook', 'ads', 'ads', 'إعلانات ممولة', 'Sponsored ads', 'الرابط', 'Link', '', 16, true),
  ('youtube', 'subscribers', 'followers', 'مشتركين', 'Subscribers', 'رابط القناة', 'Channel link', 'https://www.youtube.com/@channel', 17, false),
  ('youtube', 'views', 'views', 'مشاهدات', 'Views', 'رابط الفيديو', 'Video link', 'https://www.youtube.com/watch?v=123', 18, false),
  ('youtube', 'likes', 'likes', 'لايكات', 'Likes', 'رابط الفيديو', 'Video link', 'https://www.youtube.com/watch?v=123', 19, false),
  ('youtube', 'shares', 'shares', 'مشاركات', 'Shares', 'رابط الفيديو', 'Video link', 'https://www.youtube.com/watch?v=123', 20, false),
  ('youtube', 'hours', 'hours', 'ساعات مشاهدة', 'Watch hours', 'رابط القناة', 'Channel link', 'https://www.youtube.com/@channel', 21, false)
on conflict (platform_id, slug) do update set icon = excluded.icon, name_ar = excluded.name_ar, name_en = excluded.name_en,
  link_label_ar = excluded.link_label_ar, link_label_en = excluded.link_label_en, link_example = excluded.link_example,
  sort_order = excluded.sort_order, direct_whatsapp = excluded.direct_whatsapp, is_active = true;

-- الأسعار دي تجريبية (بالجنيه لكل 1000)، وبتتغير من الداشبورد
insert into public.services (type_id, name_ar, name_en, price, min_qty, max_qty, is_featured, sort_order)
select t.id, v.name_ar, v.name_en, v.price, 100, 100000, v.featured, v.sort_order
from (values
  ('instagram', 'followers', 'مصريين', 'Egyptian', 140, true, 1),
  ('instagram', 'followers', 'أجانب', 'Foreign', 60, false, 2),
  ('instagram', 'likes', 'مصري', 'Egyptian', 75, false, 3),
  ('instagram', 'likes', 'أجنبي', 'Foreign', 20, false, 4),
  ('instagram', 'views', 'مشاهدات', 'Views', 5, false, 5),
  ('instagram', 'shares', 'مشاركات', 'Shares', 20, false, 6),
  ('tiktok', 'followers', 'مصريين', 'Egyptian', 120, true, 7),
  ('tiktok', 'followers', 'أجانب', 'Foreign', 50, false, 8),
  ('tiktok', 'likes', 'مصري', 'Egyptian', 50, false, 9),
  ('tiktok', 'likes', 'أجنبي', 'Foreign', 15, false, 10),
  ('tiktok', 'views', 'مشاهدات', 'Views', 5, false, 11),
  ('tiktok', 'saves', 'حفظ', 'Saves', 15, false, 12),
  ('tiktok', 'shares', 'مشاركات', 'Shares', 20, false, 13),
  ('tiktok', 'coins', 'عملات', 'Coins', 700, false, 14),
  ('facebook', 'followers', 'مصريين', 'Egyptian', 120, true, 15),
  ('facebook', 'followers', 'أجانب', 'Foreign', 50, false, 16),
  ('facebook', 'likes', 'مصري', 'Egyptian', 60, false, 17),
  ('facebook', 'likes', 'أجنبي', 'Foreign', 20, false, 18),
  ('facebook', 'views', 'مشاهدات', 'Views', 10, false, 19),
  ('facebook', 'shares', 'مشاركات', 'Shares', 30, false, 20),
  ('facebook', 'members', 'أعضاء جروب', 'Group members', 80, false, 21),
  ('youtube', 'subscribers', 'مصريين', 'Egyptian', 200, true, 22),
  ('youtube', 'views', 'مشاهدات', 'Views', 40, false, 23),
  ('youtube', 'likes', 'لايكات', 'Likes', 50, false, 24),
  ('youtube', 'shares', 'مشاركات', 'Shares', 40, false, 25),
  ('youtube', 'hours', 'ساعات مشاهدة', 'Watch hours', 900, false, 26)
) as v (platform_id, slug, name_ar, name_en, price, featured, sort_order)
join public.service_types t on t.platform_id = v.platform_id and t.slug = v.slug;
end $catalog$;

commit;
