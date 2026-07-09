import type { NextApiRequest, NextApiResponse } from 'next'
import CryptoJS from 'crypto-js'
import { ESEWA_SECRET_KEY } from '@/constants'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const secretKey = ESEWA_SECRET_KEY

  const { message } = req.body

  if (!message) {
    return res.status(400).json({ error: 'message is required' })
  }

  try {
    const hash = CryptoJS.HmacSHA256(message, secretKey)
    const signature = hash.toString(CryptoJS.enc.Base64)

    return res.status(200).json({ signature })
  } catch {
    return res.status(500).json({ error: 'Failed to generate signature' })
  }
}
