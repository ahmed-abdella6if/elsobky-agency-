-- شغّل ده بعد ما تعمل المستخدم من Authentication > Users > Add user (مع Auto Confirm User)
-- غيّر الإيميل لإيميل المدير. لازم يرجّع صف واحد، ولو رجّع صفر يبقى الإيميل مكتوب غلط.
insert into public.admins (user_id)
select id from auth.users where lower(email) = lower('admin@example.com')
on conflict (user_id) do update set user_id = excluded.user_id
returning user_id;
