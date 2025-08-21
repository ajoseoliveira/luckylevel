export default function SupportPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Customer Support</h1>
      <div className="max-w-2xl space-y-6">
        <div className="bg-white rounded-lg border p-6">
          <h2 className="text-lg font-semibold mb-4">Contact Support</h2>
          <p className="text-gray-600 mb-4">Need help? We're here to assist you.</p>
          <div className="space-y-3">
            <p>
              <strong>Email:</strong> support@lucklevel.com
            </p>
            <p>
              <strong>Phone:</strong> +1 (555) 123-4567
            </p>
            <p>
              <strong>Hours:</strong> Monday - Friday, 9AM - 6PM EST
            </p>
          </div>
        </div>
        <div className="bg-white rounded-lg border p-6">
          <h2 className="text-lg font-semibold mb-4">FAQ</h2>
          <p className="text-gray-600">Check our frequently asked questions for quick answers.</p>
        </div>
      </div>
    </div>
  )
}
