import { enquirySchema } from '@/app/contact/schema'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

// Form fields come from the public internet: escape them before they go into
// the staff inbox, so submitted markup shows as text, not links or buttons.
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char])
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const parsed = enquirySchema.safeParse(body)
  if (!parsed.success) {
    return Response.json(
      { error: 'Please check the form and try again.' },
      { status: 400 }
    )
  }

  const { name, email, phone, reason, message } = parsed.data

  try {
    const { data, error } = await resend.emails.send({
      from: 'Broadhill Website <no-reply@broadhillestate.com>',
      to: ['info@broadhillestate.com'],
      // `reason` is validated against ENQUIRY_REASONS, so it is safe in the subject.
      subject: `Website enquiry: ${reason}`,
      html: `<div>
      <h1>Enquiry about ${escapeHtml(reason)}</h1>
      <div>Name: ${escapeHtml(name)}</div>
      <div>Email: ${escapeHtml(email)}</div>
      <div>Phone: ${escapeHtml(phone)}</div>
      <div>Message: ${escapeHtml(message).replace(/\r?\n/g, '<br>')}</div>
    </div>`,
    })

    if (error) {
      console.error('Enquiry email send failed', { reason, error: error.name })
      return Response.json({ error: 'Could not send your message.' }, { status: 500 })
    }

    return Response.json(data)
  } catch (error) {
    console.error('Enquiry email send threw', {
      reason,
      error: error instanceof Error ? error.message : String(error),
    })
    return Response.json({ error: 'Could not send your message.' }, { status: 500 })
  }
}
