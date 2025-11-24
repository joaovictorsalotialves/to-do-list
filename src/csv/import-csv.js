import fs from "node:fs"
import { parse } from "csv-parse"

const csvPath = new URL("./tasks.csv", import.meta.url)

async function importCSV() {
  const parser = fs
    .createReadStream(csvPath)
    .pipe(
      parse({
        delimiter: ",",
        skip_empty_lines: true,
      })
    )

  let isFirstLine = true

  for await (const row of parser) {
    if (isFirstLine) {
      isFirstLine = false
      continue
    }

    const [title, description] = row

    console.log(`🔃 Enviando: ${title}`)

    await fetch("http://localhost:3333/tasks", {
      method: "POST",
      body: JSON.stringify({ title, description }),
      headers: {
        "Content-Type": "application/json",
      },
    })
  }

  console.log("✅ Importação concluída!")
}

importCSV().catch((err) => {
  console.error("❌ Erro ao importar CSV:", err)
})
