# Okaeri Rest House

A small family-run resort's booking and internal bookkeeping system. Staff record stays and the money received for them; there is no front desk.

## Language

**Okaeri Rest House**:
The name of the resort, for guests and staff alike, and of this system.
_Avoid_: Okaeri Resort

### Stays

**Booking**:
A guest's reserved stay for one or more cabins over a check-in to check-out date range, with an agreed total price.
_Avoid_: Reservation, order

**Check-in day**:
The Manila calendar day a booking's stay starts. Every date in the app is a Manila day.
_Avoid_: Arrival time, check-in time (the stored 14:00 is a storage detail, see ADR 0002)

**Check-out day**:
The Manila calendar day a booking's stay ends.
_Avoid_: Departure time, check-out time

**Night**:
One Manila day from the check-in day up to, but not including, the check-out day. A booking's night count is the number of these days.
_Avoid_: Day (when counting a stay)

**Booking source**:
Where a booking came from, one of: Website (the guest booked on the public site), Walk-in (the guest arrived without a prior reservation), Direct (the guest reserved by phone or Messenger) or Airbnb. Staff pick Walk-in, Direct or Airbnb; Website is set only by the public site.
_Avoid_: Channel (that word means a contact channel), origin, platform

**Airbnb booking**:
A booking made on Airbnb and entered by staff by hand. Airbnb has already confirmed it, its total is the payout the resort receives, it counts as fully paid once entered, and it may carry Airbnb's confirmation code.
_Avoid_: OTA booking, external booking

**Pending booking**:
A booking that waits for payment before staff confirm it: an online booking waits for staff to verify its payment proof and choose its cabins (the guest asks only for how many), and a staff-made booking (such as a walk-in) waits for its deposit.
_Avoid_: Unverified booking, request

**Confirmed booking**:
A booking that is neither pending nor cancelled. It stays confirmed after the guest checks in or out.
_Avoid_: Active booking

**Live booking**:
A booking in Pending, Confirmed or CheckedIn. Only live bookings conflict with a block: a checked-out or cancelled booking never does.
_Avoid_: Open booking, current booking

**In-house booking**:
A checked-in booking: the guest is at the resort now.
_Avoid_: Current booking, active booking

**Needs-action booking**:
A booking that waits for staff: a pending booking, a confirmed booking past its check-in day that has not checked in, or a checked-in booking past its check-out day. An outstanding balance alone does not make a booking need action.
_Avoid_: Overdue booking, alert, task

**Special request**:
What the guest asked the resort for with a booking, such as an early check-in.
_Avoid_: Note, comment

**Internal note**:
What staff write on a booking for other staff. Guests never see it.
_Avoid_: Special request, comment, remark

**Occupancy**:
For one calendar month, the booked cabin nights of confirmed bookings divided by the number of cabins times the days in the month.
_Avoid_: Utilisation, load

**Cabin**:
A rentable accommodation that a booking occupies. Screen copy and code say cabin; the database tables keep the names `units` and `booking_units`.
_Avoid_: Room, property, unit (in new code names; the database names stay)

**Block**:
A range of nights when one cabin, or every cabin, cannot be booked, with a reason such as maintenance or aircon cleaning. Like a booking, it covers nights, so a guest can still check out on a block's first day. Blocks may overlap. Screen copy says "blocked dates".
_Avoid_: Blackout, hold, out of order

**Resort closure**:
A block that covers every cabin, including cabins added after it was made.
_Avoid_: Shutdown, holiday

### Money received

**Payment**:
Money received from a guest toward one booking, with an amount, method, date and optional proof.
_Avoid_: Transaction, receipt, deposit

**Payment proof**:
The screenshot of a GCash or bank transfer that a guest attaches when booking online, so staff can match it to money received. Admin screens call it a "payment proof"; the guest booking flow calls it a "payment screenshot".
_Avoid_: Receipt

**Soft-deleted payment**:
A payment marked as deleted: kept for history but no longer counted as money received.
_Avoid_: Voided payment, removed payment

**Refunded payment**:
A payment returned to the guest; it no longer counts as money received.

**Booking payment status**:
How much of a booking's total has been received: Pending (nothing), Partial, Completed (all of it), or Refunded (only refunded payments). Always derived from the booking's payments, never set by hand.
_Avoid_: Paid flag, verification status

**Outstanding balance**:
A booking's total price minus its counted payments.
_Avoid_: Remaining amount, due

### Guests

**Guest**:
A person who books a stay. One guest can have many bookings; each booking also keeps its own copy of the guest's name and contact. A change to the guest also changes that copy on every booking of the guest, except anonymized bookings.
_Avoid_: Customer, client

**Repeat guest**:
A guest with two or more confirmed bookings. Pending and cancelled bookings do not count.
_Avoid_: VIP, returning customer

**Total spent**:
The sum of the totals of a guest's confirmed bookings.
_Avoid_: Revenue, lifetime value

**Anonymized guest**:
A guest whose name, contact details, notes and payment proofs were removed from the guest, their bookings and the audit trail. Amounts and dates stay.

### Reaching the resort

**Contact channel**:
One way a guest can reach the resort, one of: mobile number, Viber, WhatsApp, Messenger, email, Facebook or Instagram. Each has an optional label and can be hidden from guests without being deleted. The resort keeps an ordered list of them.
_Avoid_: Contact details, contact info, social link, contact (alone, which means a guest's own phone or email)

### Documents

**Document**:
A quotation or invoice that staff make as a PDF for a client. Internal tracking only, never an official receipt.
_Avoid_: Receipt, official receipt

**Quotation**:
A document that offers a price before a stay is booked.
_Avoid_: Quote, estimate

**Invoice**:
A document that asks a client to pay for a stay.
_Avoid_: Bill, receipt

**Document number**:
The number on a document: its type prefix, the Manila year, and a count that restarts each year for each type (for example `QUO-2026-0001`). Numbers are unique, but gaps are allowed.
_Avoid_: Reference, receipt number

**Letterhead**:
The resort's name, tagline, address and contact lines printed at the top of every document. The resort has one letterhead.
_Avoid_: Header, branding
