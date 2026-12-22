const RECEIPTS_URL = `${import.meta.env.VITE_API_URL}/api/receipts`

export interface Receipt {
  id: string
  title: string
  amountInCents: number
  createdAt: string
}

export interface NewReceipt {
  title: string
  amountInCents: number
  photo: File
}

const isReceipt = (value: unknown): value is Receipt =>
  typeof value === 'object' &&
  value !== null &&
  'id' in value &&
  typeof value.id === 'string' &&
  'title' in value &&
  typeof value.title === 'string' &&
  'amountInCents' in value &&
  typeof value.amountInCents === 'number' &&
  'createdAt' in value &&
  typeof value.createdAt === 'string'

const request = async (url: string, init?: RequestInit): Promise<Response> => {
  const response = await fetch(url, init)
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
  return response
}

export const getPhotoUrl = (id: string): string => `${RECEIPTS_URL}/${id}/photo`

export const fetchReceipts = async (): Promise<Receipt[]> => {
  const response = await request(RECEIPTS_URL)
  const data: unknown = await response.json()
  if (!Array.isArray(data) || !data.every(isReceipt)) {
    throw new Error('Unexpected response format')
  }
  return data
}

export const createReceipt = async (receipt: NewReceipt): Promise<void> => {
  const body = new FormData()
  body.append('title', receipt.title)
  body.append('amountInCents', String(receipt.amountInCents))
  body.append('photo', receipt.photo)
  await request(RECEIPTS_URL, { method: 'POST', body })
}

export const deleteReceipt = async (id: string): Promise<void> => {
  await request(`${RECEIPTS_URL}/${id}`, { method: 'DELETE' })
}
