import type { NextApiRequest, NextApiResponse } from 'next'

const ESEWA_STATUS_URL =
  'https://rc-epay.esewa.com.np/api/epay/transaction/status/'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { total_amount, transaction_uuid, product_code } = req.body

  if (!total_amount || !transaction_uuid || !product_code) {
    return res.status(400).json({
      error: 'total_amount, transaction_uuid, and product_code are required',
    })
  }

  try {
    const params = new URLSearchParams({
      product_code: String(product_code),
      transaction_uuid: String(transaction_uuid),
      total_amount: String(total_amount),
    })

    const response = await fetch(`${ESEWA_STATUS_URL}?${params.toString()}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    })

    if (!response.ok) {
      return res.status(502).json({
        error: `eSewa status check failed with HTTP ${response.status}`,
        verified: false,
      })
    }

    const data = await response.json()
    const verified = data?.status === 'COMPLETE'

    return res.status(200).json({ ...data, verified })
  } catch {
    return res
      .status(500)
      .json({ error: 'Failed to verify payment', verified: false })
  }
}
