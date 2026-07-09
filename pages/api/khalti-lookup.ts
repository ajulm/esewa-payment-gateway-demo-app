import type { NextApiRequest, NextApiResponse } from 'next'
import { KHALTI_API_BASE, KHALTI_SECRET_KEY } from '@/constants'

const KHALTI_BASE = KHALTI_API_BASE

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const secretKey = KHALTI_SECRET_KEY

  const { pidx } = req.body
  if (!pidx) {
    return res.status(400).json({ error: 'pidx is required' })
  }

  try {
    const response = await fetch(`${KHALTI_BASE}/epayment/lookup/`, {
      method: 'POST',
      headers: {
        Authorization: `Key ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ pidx }),
    })

    const data = await response.json()
    // Only "Completed" means paid — trust lookup, not the redirect query param
    const verified = data?.status === 'Completed'
    return res.status(200).json({ ...data, verified })
  } catch {
    return res
      .status(500)
      .json({ error: 'Failed to verify Khalti payment', verified: false })
  }
}
