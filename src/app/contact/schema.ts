import { z } from 'zod'

export const ENQUIRY_REASONS = [
  'Looking to rent (tenant)',
  'Looking to rent (landlord)',
  'Looking to sell (book a valuation)',
  'Looking to buy',
  'General enquiries',
] as const

// Digits, spaces, brackets, dashes and an optional leading +. A single
// character class with no nested repetition, so matching stays linear-time
// on untrusted input.
const phoneRegex = /^\+?[0-9\s()-]+$/

// Shared by the contact form and /api/email, so the server enforces the same
// rules the browser does.
export const enquirySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name is too long'),
  // `.pipe` only runs the pattern checks once the length check has passed:
  // zod otherwise runs every check, so an oversized value would still be
  // fed to the pattern.
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .max(254, 'Email is too long')
    .pipe(z.string().email()),
  phone: z
    .string()
    .trim()
    .min(7, 'Phone number is invalid')
    .max(30, 'Phone number is too long')
    .pipe(z.string().regex(phoneRegex, 'Phone number is invalid')),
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
