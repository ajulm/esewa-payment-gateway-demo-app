import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import styles from '../styles/Home.module.css'

export default function Esewa() {
  const [amount, setAmount] = useState<string>('')
  const [productId, setProductId] = useState<string>('')

  const generateTransactionUuid = () => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const amountNum = parseInt(amount, 10)
    if (!amount || isNaN(amountNum) || amountNum <= 0) {
      alert('Please enter a valid integer amount')
      return
    }
    
    const transactionUuid = generateTransactionUuid()
    setProductId(transactionUuid)
    
    // eSewa API parameters according to documentation
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const productCode = process.env.NEXT_PUBLIC_ESEWA_MERCHANT_CODE || 'EPAYTEST'
    const esewaUrl =
      process.env.NEXT_PUBLIC_ESEWA_SANDBOX_URL ||
      'https://rc-epay.esewa.com.np/api/epay/main/v2/form'
    
    // Calculate amounts (for demo: tax_amount = 0, service charge = 0, delivery charge = 0)
    const taxAmount = '0'
    const productServiceCharge = '0'
    const productDeliveryCharge = '0'
    const totalAmount = amountNum.toString()
    
    // Create signature message: total_amount,transaction_uuid,product_code
    // Format must be exactly: total_amount=100,transaction_uuid=11-201-13,product_code=EPAYTEST
    // Parameters must be in the exact order specified in signed_field_names
    const signedFieldNames = 'total_amount,transaction_uuid,product_code'
    
    // Build signature message in the exact order: total_amount,transaction_uuid,product_code
    // Ensure all values are strings and properly formatted
    const signatureMessage = `total_amount=${String(totalAmount)},transaction_uuid=${String(transactionUuid)},product_code=${String(productCode)}`

    // Generate signature server-side via API
    const sigRes = await fetch('/api/generate-signature', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: signatureMessage }),
    })

    if (!sigRes.ok) {
      alert('Failed to generate payment signature. Please try again.')
      return
    }

    const { signature } = await sigRes.json()
    
    // Create and submit form to eSewa
    const form = document.createElement('form')
    form.method = 'POST'
    form.action = esewaUrl
    
    // eSewa API v2 required parameters
    const params = {
      amount: totalAmount,
      tax_amount: taxAmount,
      total_amount: totalAmount,
      transaction_uuid: transactionUuid,
      product_code: productCode,
      product_service_charge: productServiceCharge,
      product_delivery_charge: productDeliveryCharge,
      success_url: `${baseUrl}/payment/success`,
      failure_url: `${baseUrl}/payment/failure`,
      signed_field_names: signedFieldNames,
      signature: signature,
    }

    Object.entries(params).forEach(([key, value]) => {
      const input = document.createElement('input')
      input.type = 'hidden'
      input.name = key
      input.value = value
      form.appendChild(input)
    })

    document.body.appendChild(form)
    form.submit()
  }

  return (
    <>
      <Head>
        <title>eSewa Payment Gateway Demo</title>
        <meta name="description" content="Demo app for eSewa payment gateway integration" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main className={styles.main}>
        <div className={styles.container}>
          <Link href="/" className={styles.back}>← Back</Link>
          <div className={`${styles.brandBadge} ${styles.brandBadgeEsewa}`}>e</div>
          <h1 className={styles.title}>eSewa Payment Gateway Demo</h1>
          <p className={styles.description}>
            Enter the payment amount to proceed with eSewa payment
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
                min="1"
                step="1"
                required
                className={styles.input}
              />
            </div>
            
            <button type="submit" className={`${styles.button} ${styles.buttonEsewa}`}>
              Pay with eSewa
            </button>
          </form>
          
          {productId && (
            <p className={styles.productId}>
              Product ID: <code>{productId}</code>
            </p>
          )}
        </div>
      </main>
    </>
  )
}
