export type Category =
  | 'Dogs'
  | 'Cats'
  | 'Birds'
  | 'Fish'
  | 'Small Pets'
  | 'Reptiles'
  | 'Accessories'

export type Product = {
  id: number
  name: string
  category: Category
  price: number
  originalPrice: number
  rating: number
  reviews: number
  image: string
  description: string
  tag?: string
  isNew?: boolean
}

export const isCategory = (value: string): value is Category =>
  ['Dogs', 'Cats', 'Birds', 'Fish', 'Small Pets', 'Reptiles', 'Accessories'].includes(value)
