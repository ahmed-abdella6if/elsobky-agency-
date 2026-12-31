import { useEffect } from 'react'
import { usePage, useStore } from '../lib/store'
import { Footer, Header, useContact } from '../components/Layout'

export default function Terms() {
  const { t, lang } = useStore()
  const { s } = useContact()
  usePage(`${t('الشروط والسياسة', 'Terms & policy')} | ${s.name}`, lang)
  useEffect(() => { scrollTo(0, 0) }, [])
  const rows = [
    [t('الطلبات', 'Orders'), t('راجع الرابط والكمية قبل الإرسال. الحساب لازم يفضل عام طول مدة التنفيذ، ومتطلبش لنفس الرابط مرتين قبل ما الطلب الأول يكتمل.', 'Check the link and quantity before sending. The account must stay public during delivery, and the same link should not be ordered twice before the first order completes.')],
    [t('الأسعار والدفع', 'Prices and payment'), t('الأسعار بالجنيه المصري لكل 1000. الدفع بيتم بالاتفاق معانا على الواتساب، والتنفيذ بيبدأ بعد التأكيد.', 'Prices are in Egyptian pounds per 1,000. Payment is arranged with us on WhatsApp, and delivery starts after confirmation.')],
    [t('مدة التنفيذ', 'Delivery time'), t('المدة المكتوبة متوسط تقديري، وممكن تتغير حسب الضغط وتحديثات المنصات.', 'Listed times are average estimates and may change with demand and platform updates.')],
    [t('الضمان', 'Refills'), t('التعويض للخدمات المكتوب عليها ضمان بس، وخلال مدة الضمان.', 'Refills apply only to services marked with a refill period, and only within it.')],
    [t('الإلغاء', 'Cancellation'), t('الخدمات القابلة للإلغاء ممكن تتلغي قبل بدء التنفيذ. كلمنا على الواتساب برقم الطلب.', 'Cancelable services can be canceled before delivery starts. Message us on WhatsApp with your order reference.')],
    [t('الخصوصية', 'Privacy'), t('مش بنطلب كلمة سر أي حساب. لما تدوس إرسال بنسجل الخدمة والرابط والكمية عشان نتابع طلبك.', 'We never ask for account passwords. When you press send, we record the service, link and quantity to follow up on your order.')],
  ]
  return <>
    <Header />
    <main className="wrap pb-16 pt-6"><h1 className="text-4xl">{t('الشروط والسياسة', 'Terms & policy')}</h1><div className="mt-6 max-w-[70ch] space-y-6">{rows.map(([a, b]) => <section key={a}><h2 className="text-xl">{a}</h2><p className="mt-1 text-soft">{b}</p></section>)}</div></main>
    <Footer />
  </>
}
