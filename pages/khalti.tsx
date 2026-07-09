import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import styles from '../styles/Home.module.css'

export default function Khalti() {
  const [amount, setAmount] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const amountNum = parseInt(amount, 10)
    if (!amount || isNaN(amountNum) || amountNum < 10) {
      alert('Enter a valid amount of at least NPR 10')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/khalti-initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Khalti wants paisa
        body: JSON.stringify({ amount: amountNum * 100 }),
      })
      const data = await res.json()
      if (!res.ok || !data.payment_url) {
        alert('Failed to start Khalti payment. Please try again.')
        setLoading(false)
        return
      }
      // Redirect to Khalti checkout; returns to /payment/success with ?pidx=...
      window.location.href = data.payment_url
    } catch {
      alert('Failed to start Khalti payment. Please try again.')
      setLoading(false)
    }
  }

  return (
    <>
      <Head>
        <title>Khalti Payment Gateway Demo</title>
        <meta name="description" content="Demo app for Khalti payment gateway integration" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main className={styles.main}>
        <div className={styles.container}>
          <Link href="/" className={styles.back}>← Back</Link>
          <div className={`${styles.brandBadge} ${styles.brandBadgeKhalti}`}>K</div>
          <h1 className={styles.title}>Khalti Payment Gateway Demo</h1>
          <p className={styles.description}>
            Enter the payment amount to proceed with Khalti payment
          </p>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label htmlFor="amount" className={styles.label}>
                Payment Amount (NPR)
              </label>
              <input
                type="number"
                id="amount"
                name="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                min="10"
                step="1"
                required
                className={styles.input}
              />
            </div>

            <button type="submit" className={`${styles.button} ${styles.buttonKhalti}`} disabled={loading}>
              {loading ? 'Redirecting…' : 'Pay with Khalti'}
            </button>
          </form>
        </div>
      </main>
    </>
  )
}
