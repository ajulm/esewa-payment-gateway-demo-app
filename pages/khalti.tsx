import Head from 'next/head'
import Link from 'next/link'
import styles from '../styles/Home.module.css'

// ponytail: placeholder until Khalti flow is wired up
export default function Khalti() {
  return (
    <>
      <Head>
        <title>Khalti Payment</title>
      </Head>
      <main className={styles.main}>
        <div className={styles.container}>
          <h1 className={styles.title}>Khalti</h1>
          <p className={styles.description}>Khalti integration coming soon.</p>
          <Link href="/" className={styles.button}>
            Back
          </Link>
        </div>
      </main>
    </>
  )
}
