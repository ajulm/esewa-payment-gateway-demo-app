import type { NextApiRequest, NextApiResponse } from 'next'
import { KHALTI_API_BASE, KHALTI_SECRET_KEY, BASE_URL } from '@/constants'

const KHALTI_BASE = KHALTI_API_BASE

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const secretKey = KHALTI_SECRET_KEY

  const { amount, purchase_order_id, purchase_order_name } = req.body
  const amountPaisa = parseInt(amount, 10)

  // Khalti wants paisa, minimum 1000 (NPR 10)
  if (!amountPaisa || isNaN(amountPaisa) || amountPaisa < 1000) {
    return res
      .status(400)
      .json({ error: 'amount (paisa) is required and must be at least 1000' })
  }

  const baseUrl = BASE_URL

  try {
    const response = await fetch(`${KHALTI_BASE}/epayment/initiate/`, {
      method: 'POST',
      headers: {
        Authorization: `Key ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        return_url: `${baseUrl}/payment/success`,
        website_url: baseUrl,
        amount: amountPaisa,
        purchase_order_id: purchase_order_id || `order-${Date.now()}`,
        purchase_order_name: purchase_order_name || 'Demo product',
      }),
    })

    const data = await response.json()
    if (!response.ok) {
      return res
        .status(502)
        .json({ error: 'Khalti initiate failed', detail: data })
    }

    // { pidx, payment_url, expires_at, expires_in }
    return res.status(200).json(data)
  } catch {
    return res.status(500).json({ error: 'Failed to initiate Khalti payment' })
  }
}
