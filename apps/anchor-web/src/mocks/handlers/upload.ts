import { http, HttpResponse, delay } from 'msw'

const BASE = '/api/v1'
const BASE_URL = typeof window === 'undefined' ? 'http://localhost' + BASE : BASE

export const uploadHandlers = [
  http.post(`${BASE_URL}/upload/kyb`, async ({ request }) => {
    await delay(600)
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const type = formData.get('type') as string || 'BUSINESS_LICENSE'

    const fileName = file?.name || 'document.pdf'
    const fileSize = file?.size || 0
    const uploadedAt = new Date().toISOString()
    const fileHash = `0x${Array.from(new Uint8Array(32))
      .fill(0)
      .map((_, i) =>
        (fileName.charCodeAt(i % fileName.length) + fileSize + i).toString(16).padStart(2, '0')
      )
      .join('')}`

    return HttpResponse.json({
      data: {
        fileHash,
        fileName,
        uploadedAt,
      },
    })
  }),
]
