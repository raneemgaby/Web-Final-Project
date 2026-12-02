const completedPayments = [];

export function findPaymentByBookingId(bookingId) {
    return completedPayments.find( payment=> payment.bookingId === bookingId );
}

export function saveCompletedPayment(payment) {
    completedPayments.push(payment);
}