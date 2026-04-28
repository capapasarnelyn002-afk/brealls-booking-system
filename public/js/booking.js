let allAccommodations = []

function getTodayLocalDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function setMinimumDates() {
  const checkInInput = document.getElementById('check_in')
  const checkOutInput = document.getElementById('check_out')

  if (!checkInInput || !checkOutInput) return

  const today = getTodayLocalDate()
  checkInInput.min = today

  if (!checkInInput.value || checkInInput.value < today) {
    checkInInput.value = today
  }

  if (!checkOutInput.disabled) {
    checkOutInput.min = checkInInput.value || today

    if (checkOutInput.value && checkOutInput.value < checkInInput.value) {
      checkOutInput.value = checkInInput.value
    }
  }
}

async function loadAccommodations() {
  try {
    const response = await fetch('/api/accommodations')
    allAccommodations = await response.json()
    renderAccommodationOptions()
  } catch (error) {
    console.error('Failed to load accommodations:', error)
  }
}

function renderAccommodationOptions() {
  const filterElement = document.getElementById('accommodation_filter')
  const accommodationSelect = document.getElementById('accommodation_id')

  if (!filterElement || !accommodationSelect) return

  const filter = filterElement.value

  let filtered = allAccommodations.filter(item =>
    (item.status || '').toLowerCase() === 'available'
  )

  if (filter === 'room') {
    filtered = filtered.filter(item =>
      (item.type || '').toLowerCase() !== 'cottage'
    )
  }

  if (filter === 'cottage') {
    filtered = filtered.filter(item =>
      (item.type || '').toLowerCase() === 'cottage'
    )
  }

  accommodationSelect.innerHTML = '<option value="">Select accommodation</option>'

  filtered.forEach(item => {
    const option = document.createElement('option')
    option.value = item.id
    option.dataset.type = item.type || ''
    option.dataset.price = item.price || 0
    option.dataset.overnightPrice = item.overnight_price || 0
    option.dataset.name = item.name || ''

    if ((item.type || '').toLowerCase() === 'cottage') {
      option.textContent = `${item.name} - Day Use ₱${item.price}, Overnight ₱${item.overnight_price}`
    } else {
      option.textContent = `${item.name} - ₱${item.price} per night`
    }

    accommodationSelect.appendChild(option)
  })

  updateStayTypeOptions()
  updateDateFields()
}

function updateStayTypeOptions() {
  const accommodationSelect = document.getElementById('accommodation_id')
  const stayTypeSelect = document.getElementById('stay_type')

  if (!accommodationSelect || !stayTypeSelect) return

  const selectedOption = accommodationSelect.options[accommodationSelect.selectedIndex]

  if (!selectedOption || !selectedOption.dataset.type) {
    stayTypeSelect.innerHTML = '<option value="overnight">Overnight</option>'
    updateDateFields()
    return
  }

  const type = selectedOption.dataset.type.toLowerCase()

  if (type === 'cottage') {
    stayTypeSelect.innerHTML = `
      <option value="day_use">Day Use</option>
      <option value="overnight">Overnight</option>
    `
  } else {
    stayTypeSelect.innerHTML = `
      <option value="overnight">Overnight</option>
    `
  }

  updateDateFields()
}

function updateDateFields() {
  const checkInInput = document.getElementById('check_in')
  const checkOutInput = document.getElementById('check_out')
  const accommodationSelect = document.getElementById('accommodation_id')
  const stayTypeSelect = document.getElementById('stay_type')

  if (!accommodationSelect || !stayTypeSelect || !checkOutInput || !checkInInput) return

  const selectedOption = accommodationSelect.options[accommodationSelect.selectedIndex]
  const today = getTodayLocalDate()

  checkInInput.min = today

  if (!checkInInput.value || checkInInput.value < today) {
    checkInInput.value = today
  }

  if (!selectedOption || !selectedOption.dataset.type) {
    checkOutInput.disabled = false
    checkOutInput.required = true
    checkOutInput.min = checkInInput.value || today
    return
  }

  const type = selectedOption.dataset.type.toLowerCase()
  const stayType = stayTypeSelect.value

  if (type === 'cottage' && stayType === 'day_use') {
    checkOutInput.value = ''
    checkOutInput.disabled = true
    checkOutInput.required = false
  } else {
    checkOutInput.disabled = false
    checkOutInput.required = true
    checkOutInput.min = checkInInput.value || today

    if (checkOutInput.value && checkOutInput.value < checkInInput.value) {
      checkOutInput.value = checkInInput.value
    }
  }
}

function togglePaymentFields() {
  const paymentMethod = document.getElementById('payment_method').value
  const gcashFields = document.getElementById('gcashFields')

  if (paymentMethod === 'Gcash') {
    gcashFields.style.display = 'block'
    connectGcashDemo()
  } else {
    gcashFields.style.display = 'none'
    document.getElementById('gcash_reference').value = ''
  }
}

function connectGcashDemo() {
  const referenceInput = document.getElementById('gcash_reference')
  if (!referenceInput) return

  if (!referenceInput.value) {
    referenceInput.value = `GCASH-DEMO-${Date.now()}`
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadAccommodations()
  setMinimumDates()

  const filterElement = document.getElementById('accommodation_filter')
  const accommodationSelect = document.getElementById('accommodation_id')
  const stayTypeSelect = document.getElementById('stay_type')
  const paymentMethodSelect = document.getElementById('payment_method')
  const connectGcashBtn = document.getElementById('connectGcashBtn')
  const bookingForm = document.getElementById('bookingForm')
  const checkInInput = document.getElementById('check_in')

  if (filterElement) {
    filterElement.addEventListener('change', renderAccommodationOptions)
  }

  if (accommodationSelect) {
    accommodationSelect.addEventListener('change', updateStayTypeOptions)
  }

  if (stayTypeSelect) {
    stayTypeSelect.addEventListener('change', updateDateFields)
  }

  if (checkInInput) {
    checkInInput.addEventListener('change', updateDateFields)
  }

  if (paymentMethodSelect) {
    paymentMethodSelect.addEventListener('change', togglePaymentFields)
  }

  if (connectGcashBtn) {
    connectGcashBtn.addEventListener('click', connectGcashDemo)
  }

  togglePaymentFields()

  if (!bookingForm) return

  bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault()

    const formData = new FormData(bookingForm)
    const payload = Object.fromEntries(formData.entries())
    const today = getTodayLocalDate()

    if (payload.check_in < today) {
      alert('You cannot book a past date.')
      return
    }

    const selectedOption = accommodationSelect.options[accommodationSelect.selectedIndex]
    const selectedType = selectedOption?.dataset?.type?.toLowerCase() || ''
    const selectedName = selectedOption?.dataset?.name || ''

    if (selectedType === 'cottage' && payload.stay_type === 'day_use') {
      payload.check_out = payload.check_in
    }

    if (payload.payment_method === 'Gcash' && !payload.gcash_reference) {
      payload.gcash_reference = `GCASH-DEMO-${Date.now()}`
    }

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      const result = await response.json()

      if (!response.ok) {
        alert(result.message || 'Booking failed')
        return
      }

      localStorage.setItem('bookingReceipt', JSON.stringify({
        bookingId: result.bookingId,
        receiptNumber: result.receiptNumber,
        fullname: payload.fullname,
        email: payload.email,
        phone: payload.phone,
        accommodationName: selectedName,
        stayType: payload.stay_type,
        checkIn: payload.check_in,
        checkOut: payload.check_out,
        guests: payload.guests,
        paymentMethod: payload.payment_method,
        paymentStatus: result.paymentStatus,
        gcashReference: payload.gcash_reference || '',
        totalAmount: result.totalAmount,
        bookedOn: result.bookedOn
      }))

      window.location.href = 'receipt.html'
    } catch (error) {
      console.error('Booking error:', error)
      alert('Server error. Please try again.')
    }
  })
})