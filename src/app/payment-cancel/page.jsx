import Link from 'next/link';

export default async function PaymentCancelPage({ searchParams }) {
  const { appointmentId } = await searchParams;

  return (
    <main className="p-8 max-w-lg mx-auto text-center">
      <h1 className="text-2xl font-bold">Payment Canceled</h1>
      <p className="mt-3 text-gray-600">
        Your payment for appointment{' '}
        <span className="font-mono">{appointmentId || ''}</span> was not
        completed. No charge was made.
      </p>
      <Link
        href="/dashboard/customer/myAppointments"
        className="inline-block mt-6 px-4 py-2 rounded bg-black text-white"
      >
        Back to Appointments
      </Link>
    </main>
  );
}