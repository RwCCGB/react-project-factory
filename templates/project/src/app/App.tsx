import { project } from '../config/project'
import styles from './App.module.css'

export function App() {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <p className={styles.eyebrow}>React project ready</p>
        <h1 className={styles.title}>{project.name}</h1>
        <p className={styles.description}>{project.description}</p>
      </section>
    </main>
  )
}
