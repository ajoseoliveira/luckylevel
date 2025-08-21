export default function NewsletterPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Newsletter Subscription</h1>
      <div className="max-w-2xl">
        <div className="bg-white rounded-lg border p-6">
          <h2 className="text-lg font-semibold mb-4">Stay Updated</h2>
          <p className="text-gray-600 mb-6">
            Get the latest job opportunities and career insights delivered to your inbox.
          </p>
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <input
                type="email"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your email"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
