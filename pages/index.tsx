import Head from 'next/head'
import Link from 'next/link'
import styles from '../styles/Home.module.css'

export default function Home() {
  return (
    <>
      <Head>
        <title>Payment Gateway Demo</title>
        <meta name="description" content="Choose a payment gateway" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main className={styles.main}>
        <div className={styles.container}>
          <h1 className={styles.title}>Choose Payment Method</h1>
          <p className={styles.description}>Select a gateway to continue</p>

          <div className={styles.form}>
            <Link href="/esewa" className={`${styles.button} ${styles.buttonEsewa}`}>
              <span className={styles.mark}>e</span>
              Pay with eSewa
            </Link>
            <Link href="/khalti" className={`${styles.button} ${styles.buttonKhalti}`}>
              <span className={styles.mark}>K</span>
              Pay with Khalti
            </Link>
          </div>
        </div>
      </main>
    </>
  )
}
