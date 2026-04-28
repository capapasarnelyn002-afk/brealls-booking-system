const express = require('express')
const axios = require('axios')

const router = express.Router()

function getPayMongoAuthHeader(secretKey) {
  const encoded = Buffer.from(`${secretKey}:`).toString('base64')
  return `Basic ${encoded}`
}

router.post('/gcash-checkout', async (req, res) => {
  try {
    const {
      bookingId,
      customerName,
      customerEmail,
      customerPhone,
      accommodationName,
      amount
    } = req.body

    if (!bookingId || !customerName || !customerEmail || !accommodationName || !amount) {
      return res.status(400).json({ message: 'Missing required payment details.' })
    }

    const secretKey = process.env.PAYMONGO_SECRET_KEY
    const appBaseUrl = process.env.APP_BASE_URL || 'http://localhost:3000'

    if (!secretKey || secretKey === 'sk_test_your_test_secret_key_here') {
      return res.status(400).json({
        message: 'PayMongo secret key is missing or not configured yet.'
      })
    }

    const response = await axios.post(
      'https://api.paymongo.com/v1/checkout_sessions',
      {
        data: {
          attributes: {
            billing: {
              name: customerName,
              email: customerEmail,
              phone: customerPhone || ''
            },
            send_email_receipt: true,
            show_description: true,
            show_line_items: true,
            payment_method_types: ['gcash'],
            line_items: [
              {
                currency: 'PHP',
                amount: Math.round(Number(amount) * 100),
                name: accommodationName,
                quantity: 1
              }
            ],
            description: `Brealls Resorts Booking #${bookingId}`,
            success_url: `${appBaseUrl}/receipt.html?bookingId=${bookingId}`,
            cancel_url: `${appBaseUrl}/booking.html`,
            metadata: {
              booking_id: String(bookingId),
              accommodation_name: accommodationName
            }
          }
        }
      },
      {
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
          authorization: getPayMongoAuthHeader(secretKey)
        }
      }
    )

    const checkout = response.data.data.attributes

    res.json({
      checkoutUrl: checkout.checkout_url
    })
  } catch (error) {
    const message =
      error.response?.data?.errors?.[0]?.detail ||
      error.response?.data?.message ||
      error.message

    res.status(500).json({ message })
  }
})

module.exports = router