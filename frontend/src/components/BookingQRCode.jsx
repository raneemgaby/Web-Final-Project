import { QRCodeSVG } from "qrcode.react";
import { getTicketUrl } from "../utils/ticketUrl";
function BookingQRCode({ bookingReference }) {
  return (
    <div className="booking-qr">
      <span className="booking-qr-label">
        Booking reference
      </span>

      <strong className="booking-qr-reference">
        {bookingReference}
      </strong>

      <QRCodeSVG
        value={getTicketUrl(bookingReference)}
        size={100}
        level="M"
        marginSize={4}
        bgColor="#FFFFFF"
        fgColor="#000000"
        title={`Booking ${bookingReference}`}
      />

      <span className="booking-qr-caption">
        Scan booking reference
      </span>
    </div>
  );
}

export default BookingQRCode;