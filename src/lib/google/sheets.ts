import "server-only"
import { google, type sheets_v4 } from "googleapis"

import { env } from "@/lib/env"

const SHEET_NAME = "Pedidos"
const SHEET_RANGE = `${SHEET_NAME}!A:H`
const HEADER_ROW = [
  "Nº Pedido",
  "Data",
  "Hora",
  "Cliente",
  "Produto",
  "Quantidade",
  "Observação",
  "Status",
]

function getSheetsClient() {
  const auth = new google.auth.JWT({
    email: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  })
  return google.sheets({ version: "v4", auth })
}

// Evita checar/criar a aba a cada chamada dentro do mesmo processo do servidor.
let sheetEnsured = false

async function ensurePedidosSheet(sheets: sheets_v4.Sheets): Promise<void> {
  if (sheetEnsured) return

  const spreadsheet = await sheets.spreadsheets.get({
    spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
  })

  const existe = spreadsheet.data.sheets?.some(
    (sheet) => sheet.properties?.title === SHEET_NAME
  )

  if (!existe) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
      requestBody: {
        requests: [{ addSheet: { properties: { title: SHEET_NAME } } }],
      },
    })

    await sheets.spreadsheets.values.update({
      spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
      range: `${SHEET_NAME}!A1:H1`,
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [HEADER_ROW] },
    })
  }

  sheetEnsured = true
}

export type LinhaPedidoSheets = {
  numeroPedido: string
  data: string
  hora: string
  cliente: string
  produto: string
  quantidade: number
  observacao: string
  status: string
}

/**
 * Sincronizacao best-effort: falha aqui nunca deve bloquear o fluxo de
 * criacao/edicao/aprovacao de pedido. O chamador decide o que fazer com
 * o retorno (ex.: registrar em logs).
 */
export async function syncPedidoParaSheets(
  linhas: LinhaPedidoSheets[]
): Promise<{ ok: true } | { ok: false; erro: string }> {
  try {
    const sheets = getSheetsClient()
    await ensurePedidosSheet(sheets)

    await sheets.spreadsheets.values.append({
      spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
      range: SHEET_RANGE,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: linhas.map((linha) => [
          linha.numeroPedido,
          linha.data,
          linha.hora,
          linha.cliente,
          linha.produto,
          linha.quantidade,
          linha.observacao,
          linha.status,
        ]),
      },
    })
    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      erro: error instanceof Error ? error.message : "Erro desconhecido",
    }
  }
}
