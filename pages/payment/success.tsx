import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import styles from '../../styles/Payment.module.css'

export default function PaymentSuccess() {
  const router = useRouter()
  const [paymentData, setPaymentData] = useState<{
    total_amount?: string
    amount?: string
    ref_id?: string
    refId?: string
    transaction_uuid?: string
    oid?: string
    product_code?: string
    status?: string
  }>({})
  const [verificationStatus, setVerificationStatus] = useState<
    'idle' | 'loading' | 'verified' | 'failed' | 'error'
  >('idle')

  useEffect(() => {
    if (!router.isReady) return

    // eSewa v2 redirects with a single base64-encoded `data` param.
    // Fall back to plain query params for older/manual flows.
    let fields: Record<string, string> = {}
    if (typeof router.query.data === 'string') {
      try {
        fields = JSON.parse(atob(router.query.data))
      } catch {
        // ponytail: malformed data → treat as no fields, UI shows nothing to verify
      }
    }
    const pick = (k: string): string | undefined =>
      fields[k] ??
      (typeof router.query[k] === 'string'
        ? (router.query[k] as string)
        : undefined)

    const total_amount = pick('total_amount')
    const transaction_uuid = pick('transaction_uuid')
    const product_code = pick('product_code')
    const pidx = pick('pidx')

    // Khalti returns amount in paisa; show NPR
    const khaltiAmount = pick('amount')
    setPaymentData({
      total_amount,
      amount: pidx && khaltiAmount ? String(Number(khaltiAmount) / 100) : khaltiAmount,
      ref_id: pick('ref_id') ?? pick('transaction_id'),
      refId: pick('refId'),
      transaction_uuid: transaction_uuid ?? pidx,
      oid: pick('oid') ?? pick('purchase_order_id'),
      product_code,
      status: pick('status'),
    })

    // Khalti flow: verify via lookup (pidx). Trust lookup, not the query status.
    if (pidx) {
      setVerificationStatus('loading')
      fetch('/api/khalti-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pidx }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.verified) {
            setVerificationStatus('verified')
          } else {
            // Khalti reuses return_url for cancel/expiry/failure too —
            // only "Completed" is a real payment, everything else is a failure.
            const status = data.status ?? pick('status') ?? 'Failed'
            router.replace(
              `/payment/failure?status=${encodeURIComponent(status)}&pidx=${pidx}`
            )
          }
        })
        .catch(() => setVerificationStatus('error'))
      return
    }

    if (!total_amount || !transaction_uuid || !product_code) return

    setVerificationStatus('loading')

    fetch('/api/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ total_amount, transaction_uuid, product_code }),
    })
      .then((res) => res.json())
      .then((data) => {
        setVerificationStatus(data.verified ? 'verified' : 'failed')
      })
      .catch(() => {
        setVerificationStatus('error')
      })
  }, [router.isReady, router.query])

  return (
    <>
      <Head>
        <title>Payment Success - eSewa Demo</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.successIcon}>✓</div>
          <h1 className={styles.title}>Payment Successful!</h1>
          <p className={styles.message}>
            Your payment has been processed successfully.
          </p>

          {verificationStatus === 'loading' && (
            <p className={styles.message}>Verifying payment…</p>
          )}
          {verificationStatus === 'verified' && (
            <p style={{ color: '#10b981', fontWeight: 600 }}>
              ✓ Payment verified
            </p>
          )}
          {verificationStatus === 'failed' && (
            <p style={{ color: '#ef4444', fontWeight: 600 }}>
              ⚠ Warning: payment could not be confirmed
            </p>
          )}
          {verificationStatus === 'error' && (
            <p style={{ color: '#f59e0b', fontWeight: 600 }}>
              ⚠ Could not reach gateway to verify payment
            </p>
          )}

          <div className={styles.details}>
            <h2 className={styles.detailsTitle}>Payment Details</h2>
            {(paymentData.total_amount || paymentData.amount) && (
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Amount:</span>
                <span className={styles.detailValue}>NPR {paymentData.total_amount || paymentData.amount}</span>
              </div>
            )}
            {(paymentData.transaction_uuid || paymentData.oid) && (
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Transaction UUID:</span>
                <span className={styles.detailValue}>{paymentData.transaction_uuid || paymentData.oid}</span>
              </div>
            )}
            {(paymentData.ref_id || paymentData.refId) && (
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Reference ID:</span>
                <span className={styles.detailValue}>{paymentData.ref_id || paymentData.refId}</span>
              </div>
            )}
            {paymentData.product_code && (
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Product Code:</span>
                <span className={styles.detailValue}>{paymentData.product_code}</span>
              </div>
            )}
            {paymentData.status && (
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Status:</span>
                <span className={styles.detailValue}>{paymentData.status}</span>
              </div>
            )}
          </div>
          
          <div className={styles.actions}>
            <Link href="/" className={styles.button}>
              Make Another Payment
            </Link>
          </div>
        </div>
      </main>
    </>
  )
}
