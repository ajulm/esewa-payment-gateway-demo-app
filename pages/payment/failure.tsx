import { useRouter } from 'next/router'
import Head from 'next/head'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import styles from '../../styles/Payment.module.css'

export default function PaymentFailure() {
  const router = useRouter()
  const [failureParams, setFailureParams] = useState<Record<string, string>>({})

  useEffect(() => {
    if (router.isReady) {
      const params: Record<string, string> = {}
      Object.entries(router.query).forEach(([key, value]) => {
        if (typeof value === 'string') params[key] = value
      })
      setFailureParams(params)
    }
  }, [router.isReady, router.query])

  return (
    <>
      <Head>
        <title>Payment Failed - eSewa Demo</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.failureIcon}>✗</div>
          <h1 className={styles.title}>Payment Failed</h1>
          <p className={styles.message}>
            Your payment could not be processed. This may be due to:
          </p>
          <ul className={styles.errorList}>
            <li>Payment was cancelled</li>
            <li>Insufficient balance</li>
            <li>Network error</li>
            <li>Invalid payment details</li>
          </ul>

          {Object.keys(failureParams).length > 0 && (
            <div className={styles.details}>
              <h2 className={styles.detailsTitle}>Failure Details</h2>
              {Object.entries(failureParams).map(([key, value]) => (
                <div key={key} className={styles.detailRow}>
                  <span className={styles.detailLabel}>{key}</span>
                  <span className={styles.detailValue}>{value}</span>
                </div>
              ))}
            </div>
          )}

          <div className={styles.actions}>
            <Link href="/" className={styles.button}>
              Try Again
            </Link>
          </div>
        </div>
      </main>
    </>
  )
}
