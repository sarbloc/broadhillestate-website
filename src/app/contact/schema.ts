import { z } from 'zod'

export const ENQUIRY_REASONS = [
  'Looking to rent (tenant)',
  'Looking to rent (landlord)',
  'Looking to sell (book a valuation)',
  'Looking to buy',
  'General enquiries',
] as const

const phoneRegex = new RegExp(
  /^([+]?[\s0-9]+)?(\d{3}|[(]?[0-9]+[)])?([-]?[\s]?[0-9])+$/
)

// Shared by the contact form and /api/email, so the server enforces the same
// rules the browser does.
export const enquirySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name is too long'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .max(254, 'Email is too long')
    .email(),
  phone: z
    .string()
    .trim()
    .max(30, 'Phone number is too long')
    .regex(phoneRegex, 'Phone number is invalid'),
  reason: z.enum(ENQUIRY_REASONS, {
    errorMap: () => ({ message: 'Reason is required' }),
  }),
  message: z
    .string()
    .trim()
    .min(1, 'Message is required')
    .max(5000, 'Message is too long'),
})

export type Enquiry = z.infer<typeof enquirySchema>
