import type { Product } from './catalog'
import { isCategory } from './catalog'
import { supabase, type Json } from './supabase'

export async function fetchProducts(): Promise<Product[]> {
  if (!supabase) throw new Error('Supabase is not configured.')

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('id')

  if (error) throw new Error(`Could not load products: ${error.message}`)

  return data.map((row) => {
    if (!isCategory(row.category)) {
      throw new Error(`Product "${row.name}" has an unsupported category.`)
    }
    return {
      id: row.id,
      name: row.name,
      category: row.category,
      price: row.price,
      originalPrice: row.original_price,
      rating: row.rating,
      reviews: row.reviews,
      image: row.image_url,
      description: row.description,
      tag: row.tag ?? undefined,
      isNew: row.is_new,
    }
  })
}

export async function placeOrder(input: {
  customerName: string
  email: string
  deliveryAddress: string
  paymentMethod: string
  couponCode: string
  items: { productId: number; quantity: number }[]
}): Promise<string> {
  if (!supabase) throw new Error('Add your Supabase URL and anon key to enable ordering.')

  const { data, error } = await supabase.rpc('place_order', {
    p_customer_name: input.customerName,
    p_email: input.email,
    p_delivery_address: input.deliveryAddress,
    p_payment_method: input.paymentMethod,
    p_coupon_code: input.couponCode,
    p_items: input.items.map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
    })) as Json,
  })

  if (error) throw new Error(`Order could not be placed: ${error.message}`)
  if (!data) throw new Error('The order was not created. Please try again.')
  return data
}
