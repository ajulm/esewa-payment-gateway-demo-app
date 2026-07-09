import type { NextApiRequest, NextApiResponse } from 'next'

const KHALTI_BASE =
  process.env.KHALTI_API_BASE || 'https://dev.khalti.com/api/v2'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const secretKey = process.env.KHALTI_SECRET_KEY
  if (!secretKey) {
    return res.status(500).json({ error: 'KHALTI_SECRET_KEY not configured' })
  }

  const { amount, purchase_order_id, purchase_order_name } = req.body
  const amountPaisa = parseInt(amount, 10)

  // Khalti wants paisa, minimum 1000 (NPR 10)
  if (!amountPaisa || isNaN(amountPaisa) || amountPaisa < 1000) {
    return res
      .status(400)
      .json({ error: 'amount (paisa) is required and must be at least 1000' })
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'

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
