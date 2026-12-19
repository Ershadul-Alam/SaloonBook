import Link from 'next/link';

export default async function PaymentSuccessPage({ searchParams }) {
  const { appointmentId } = await searchParams;

  return (
    <main className="p-8 max-w-lg mx-auto text-center">
      <h1 className="text-2xl font-bold">Payment Received</h1>
      <p className="mt-3 text-gray-600">
        Thank you! We are confirming your payment for appointment{' '}
        <span className="font-mono">{appointmentId || ''}</span>. Your
        booking status will update shortly.
      </p>
      <Link
        href="/dashboard/customer/myAppointments"
        className="inline-block mt-6 px-4 py-2 rounded bg-black text-white"
      >
        View My Appointments
      </Link>
    </main>
  );
}