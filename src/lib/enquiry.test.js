import { describe, expect, it, vi } from 'vitest'
import { leadPayload, mailtoUrl, normalisePhone, sendEnquiry } from '@/lib/enquiry'

const enquiry = {
  name: 'A Buyer',
  business: 'Example Bullion',
  email: 'buyer@example.com',
  phone: '98765 43210',
  city: 'Coimbatore',
  interests: ['orob Desk', 'orob Sync'],
  message: 'Phone orders & a rate sheet',
}

const endpoint = 'https://crm.example.com/api/v1/LeadCapture/public-form-key'

describe('sendEnquiry', () => {
  it('opens a pre-filled email to the configured inbox when no CRM endpoint is set', async () => {
    const openUrl = vi.fn()
    const fetchImpl = vi.fn()
    const result = await sendEnquiry(enquiry, { endpoint: '', openUrl, fetchImpl })

    expect(result.delivery).toBe('mailto')
    expect(fetchImpl).not.toHaveBeenCalled()
    const url = openUrl.mock.calls[0][0]
    expect(url.startsWith('mailto:contact@xaurum.in?')).toBe(true)
    const body = decodeURIComponent(url.split('body=')[1])
    expect(body).toContain('Business: Example Bullion')
    expect(body).toContain('Mobile: 98765 43210')
    expect(body).toContain('Interested in: orob Desk, orob Sync')
    expect(body).toContain('Phone orders & a rate sheet')
  })

  it('posts the enquiry to the CRM Lead Capture when an endpoint is set', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, status: 200 })
    const visit = { landingPage: '/orob-desk', referrer: 'https://www.google.com/', campaign: 'utm_source=newsletter' }
    const result = await sendEnquiry(enquiry, { endpoint, fetchImpl, openUrl: vi.fn(), visit })

    expect(result.delivery).toBe('crm')
    const [url, request] = fetchImpl.mock.calls[0]
    expect(url).toBe(endpoint)
    expect(request.method).toBe('POST')
    expect(request.headers['Content-Type']).toBe('application/json')
    const payload = JSON.parse(request.body)
    expect(payload).toEqual({
      lastName: 'A Buyer',
      accountName: 'Example Bullion',
      emailAddress: 'buyer@example.com',
      phoneNumber: '+919876543210',
      addressCity: 'Coimbatore',
      description: [
        'Interested in: orob Desk, orob Sync',
        'How they trade today:\nPhone orders & a rate sheet',
        'Landing page: /orob-desk\nReferrer: https://www.google.com/\nCampaign: utm_source=newsletter',
      ].join('\n\n'),
    })
  })

  it('reports a delivery the CRM refused', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: false, status: 400 })
    await expect(sendEnquiry(enquiry, { endpoint, fetchImpl, visit: {} })).rejects.toThrow('HTTP 400')
  })
})

describe('leadPayload', () => {
  it('leaves out the fields the visitor skipped', () => {
    const payload = leadPayload({ ...enquiry, email: '', city: '', message: '' }, {})
    expect(payload).toEqual({
      lastName: 'A Buyer',
      accountName: 'Example Bullion',
      phoneNumber: '+919876543210',
      description: 'Interested in: orob Desk, orob Sync',
    })
  })
})

describe('normalisePhone', () => {
  it.each([
    ['9876543210', '+919876543210'],
    ['098765 43210', '+919876543210'],
    ['91 98765-43210', '+919876543210'],
    ['+91 98765 43210', '+919876543210'],
    ['+44 20 7946 0958', '+442079460958'],
  ])('reads %s as %s', (typed, expected) => {
    expect(normalisePhone(typed)).toBe(expected)
  })

  it.each(['', '98765', '12345 67890', 'call me', '98765+43210'])('refuses %s', (typed) => {
    expect(normalisePhone(typed)).toBe('')
  })
})

describe('mailtoUrl', () => {
  it('encodes the subject with the business name', () => {
    expect(mailtoUrl(enquiry, 'sales@example.com')).toContain('mailto:sales@example.com?subject=Website%20enquiry%3A%20Example%20Bullion')
  })
})
