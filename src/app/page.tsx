import { Button } from "@mantine/core";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <Button>Hola</Button>
      </main>
    </div>
  );
}
