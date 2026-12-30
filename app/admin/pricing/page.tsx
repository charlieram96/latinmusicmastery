import { AdminText } from '@/components/admin/admin-text'
import { getPricing } from '@/lib/payments/pricing-source'
import { PricingForm } from './pricing-form'

export const metadata = {
  title: 'Pricing — Admin',
}

export default async function AdminPricingPage() {
  const prices = await getPricing()

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-3xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight"><AdminText text={"Pricing"} /></h1>
        </div>
        <PricingForm priceId={process.env.STRIPE_SOLFEO_PRICE_ID || prices.base_monthly.stripe_price_id}
          managed={!!process.env.STRIPE_SOLFEO_PRICE_ID} />
      </div>
    </div>
  )
}
