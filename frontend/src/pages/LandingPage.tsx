import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center font-semibold text-sm">
              NT
            </div>
            <h1 className="text-lg font-semibold tracking-tight text-gray-900">
              NoToxic AI
            </h1>
          </div>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            <a
              href="#features"
              className="text-sm font-medium text-gray-600 hover:text-black transition-colors duration-200"
            >
              Features
            </a>

            <a
              href="#pricing"
              className="text-sm font-medium text-gray-600 hover:text-black transition-colors duration-200"
            >
              Pricing
            </a>

            <a
              href="#docs"
              className="text-sm font-medium text-gray-600 hover:text-black transition-colors duration-200"
            >
              Docs
            </a>
          </div>

          {/* CTA */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/login")}
              className="px-6 py-2.5 bg-black text-white rounded-xl text-sm font-semibold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
            >
              Get API Key
            </button>
          </div>
        </div>
      </nav>
      {/* <nav className="w-full border-b bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">SafeGuard AI</h1>
          <div className="flex items-center gap-6">
            <a
              href="#features"
              className="text-sm text-gray-600 hover:text-black"
            >
              Features
            </a>
            <a
              href="#pricing"
              className="text-sm text-gray-600 hover:text-black"
            >
              Pricing
            </a>
            <button className="px-5 py-2 bg-black text-white rounded-xl text-sm hover:opacity-90">
              Get API Key
            </button>
          </div>
        </div>
      </nav> */}

      {/* Hero */}
      <section className="relative overflow-hidden py-32 bg-linear-to-b from-white via-gray-50 to-white">
        {/* Background Glow */}
        <div className="absolute inset-0 -z-10 flex justify-center">
          <div className="w-150 h-150 bg-black/5 blur-3xl rounded-full -mt-50" />
        </div>

        <div className="max-w-6xl mx-auto px-6 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-5 py-2 bg-black/5 backdrop-blur-sm border border-gray-200 rounded-full text-xs font-semibold tracking-wide mb-8">
            ⚡ Fast • Accurate • Developer First
          </div>

          {/* Headline */}
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight text-gray-900">
            AI Moderation API
            <br />
            <span className="bg-linear-to-r from-black to-gray-500 bg-clip-text text-transparent">
              For Text & Images
            </span>
          </h2>

          {/* Subtext */}
          <p className="mt-8 text-gray-600 max-w-2xl mx-auto text-xl leading-relaxed">
            Protect your platform from hate speech, violence, and explicit
            content with a scalable, credit-based AI moderation infrastructure
            built for developers.
          </p>

          {/* CTA */}
          <div className="mt-12 flex flex-col sm:flex-row justify-center gap-4">
            <button
              onClick={() => navigate("/login")}
              className="px-10 py-4 bg-black text-white rounded-2xl text-sm font-semibold shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              Start Free Trial
            </button>

            <button className="px-10 py-4 border border-gray-300 rounded-2xl text-sm font-medium hover:bg-gray-100 transition">
              View Docs
            </button>
          </div>

          {/* Trust Line */}
          <p className="mt-8 text-xs text-gray-500">
            No credit card required • Instant API key access
          </p>
        </div>
      </section>
      {/* <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <div className="inline-block px-4 py-1 bg-gray-100 rounded-full text-xs font-medium mb-6">
          ⚡ Fast • Accurate • Developer First
        </div>
        <h2 className="text-4xl md:text-6xl font-bold leading-tight">
          AI Moderation API
          <br />
          For Text & Images
        </h2>
        <p className="mt-6 text-gray-600 max-w-2xl mx-auto text-lg">
          Protect your platform from hate speech, violence, and explicit content
          with a simple credit-based moderation API.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <button className="px-8 py-3 bg-black text-white rounded-2xl text-sm hover:opacity-90">
            Start Free Trial
          </button>
          <button className="px-8 py-3 border rounded-2xl text-sm hover:bg-gray-100">
            View Docs
          </button>
        </div>
      </section> */}

      {/* Features */}
      <section
        id="features"
        className="relative py-28 bg-linear-to-b from-white via-gray-50 to-white"
      >
        <div className="max-w-6xl mx-auto px-6">
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-4xl font-bold tracking-tight text-gray-900">
              Powerful Moderation Infrastructure
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Protect your platform with enterprise-grade AI moderation for text
              and images.
            </p>
          </div>

          {/* Feature Grid */}
          <div className="mt-20 grid md:grid-cols-3 gap-10">
            {/* Text Moderation */}
            <div className="group bg-white/70 backdrop-blur-xl p-10 rounded-3xl border border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-black text-white text-xl">
                📝
              </div>

              <h3 className="mt-6 font-semibold text-xl text-gray-900">
                Text Moderation
              </h3>

              <p className="text-gray-600 mt-4 leading-relaxed">
                Instantly detect hate speech, harassment, violence, and unsafe
                language using advanced AI classification models.
              </p>

              <div className="mt-6 text-sm text-black font-medium group-hover:underline">
                Learn more →
              </div>
            </div>

            {/* Image Moderation */}
            <div className="group bg-white/70 backdrop-blur-xl p-10 rounded-3xl border border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-black text-white text-xl">
                🖼️
              </div>

              <h3 className="mt-6 font-semibold text-xl text-gray-900">
                Image Moderation
              </h3>

              <p className="text-gray-600 mt-4 leading-relaxed">
                Automatically flag nudity, explicit imagery, and harmful visuals
                with high-accuracy detection.
              </p>

              <div className="mt-6 text-sm text-black font-medium group-hover:underline">
                Learn more →
              </div>
            </div>

            {/* Credit Billing */}
            <div className="group bg-white/70 backdrop-blur-xl p-10 rounded-3xl border border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-black text-white text-xl">
                💳
              </div>

              <h3 className="mt-6 font-semibold text-xl text-gray-900">
                Credit-Based Billing
              </h3>

              <p className="text-gray-600 mt-4 leading-relaxed">
                1 credit = 1 API call. No subscriptions. No hidden fees. Pay
                only for what you use.
              </p>

              <div className="mt-6 text-sm text-black font-medium group-hover:underline">
                Learn more →
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* <section id="features" className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-10">
          <div className="bg-white p-8 rounded-3xl shadow-sm border">
            <h3 className="font-semibold text-lg">Text Moderation</h3>
            <p className="text-sm text-gray-600 mt-3">
              Instantly detect hate, harassment, violence, and unsafe language.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border">
            <h3 className="font-semibold text-lg">Image Moderation</h3>
            <p className="text-sm text-gray-600 mt-3">
              Automatically flag nudity, explicit imagery, and harmful visuals.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border">
            <h3 className="font-semibold text-lg">Credit Based Billing</h3>
            <p className="text-sm text-gray-600 mt-3">
              1 credit = 1 API call. No hidden fees. Pay only for what you use.
            </p>
          </div>
        </div>
      </section> */}

      {/* Integration */}
      <section className="py-28 bg-linear-to-b from-white to-gray-50">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="inline-block px-4 py-1 bg-black text-white text-xs rounded-full mb-6 tracking-wide">
            Developer Experience
          </div>

          <h3 className="text-4xl md:text-5xl font-bold tracking-tight">
            Integrate in Minutes
          </h3>
          <p className="text-gray-600 mt-6 text-lg max-w-2xl mx-auto">
            Clean REST architecture, secure API keys, and predictable
            credit-based billing. Designed for modern SaaS products.
          </p>

          <div className="mt-14 bg-gray-950 text-gray-100 rounded-3xl shadow-2xl border border-gray-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-gray-900 border-b border-gray-800">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              </div>
              <span className="text-xs text-gray-400 font-mono">Terminal</span>
            </div>

            <div className="p-8 text-left text-sm font-mono overflow-x-auto leading-relaxed">
              {`curl -X POST https://api.safeguardai.com/v1/moderate/text \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "text": "User generated content"
  }'`}
            </div>
          </div>

          <div className="mt-10 flex justify-center gap-6 text-sm text-gray-600">
            <div>
              ⚡ Avg Response:{" "}
              <span className="font-semibold text-black">120ms</span>
            </div>
            <div>🔐 Secure API Keys</div>
            <div>📊 1 Credit = 1 Call</div>
          </div>
        </div>
      </section>

      {/* Pricing - Credit Based */}
      <section
        id="pricing"
        className="relative py-28 bg-linear-to-b from-white via-gray-50 to-white"
      >
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h3 className="text-4xl font-bold tracking-tight text-gray-900">
            Simple Credit-Based Pricing
          </h3>
          <p className="text-gray-600 mt-4 text-lg">
            1 Credit = 1 API Call. No subscriptions. No hidden fees.
          </p>

          <div className="mt-20 grid md:grid-cols-3 gap-10">
            {/* Starter */}
            <div className="relative bg-white/70 backdrop-blur-xl p-10 rounded-3xl border border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <h4 className="font-semibold text-lg text-gray-800">
                Starter Pack
              </h4>

              <div className="mt-6">
                <span className="text-5xl font-bold text-gray-900">$10</span>
              </div>

              <p className="text-gray-600 mt-3">10,000 Credits</p>
              <p className="text-sm text-gray-500 mt-1">$0.001 per API call</p>

              <ul className="mt-6 space-y-3 text-sm text-gray-600 text-left">
                <li>✔ Instant access</li>
                <li>✔ No expiration</li>
                <li>✔ Email support</li>
              </ul>

              <button className="mt-8 w-full py-3 rounded-xl bg-black text-white font-medium hover:opacity-90 transition">
                Buy Credits
              </button>
            </div>

            {/* Growth - Featured */}
            <div className="relative p-10 rounded-3xl bg-black text-white shadow-2xl scale-105 border border-black hover:scale-110 transition-all duration-300">
              {/* Badge */}
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <span className="bg-white text-black text-xs font-semibold px-4 py-1 rounded-full shadow">
                  MOST POPULAR
                </span>
              </div>

              <h4 className="font-semibold text-lg">Growth Pack</h4>

              <div className="mt-6">
                <span className="text-5xl font-bold">$49</span>
              </div>

              <p className="mt-3 opacity-80">60,000 Credits</p>
              <p className="text-sm mt-1 opacity-70">$0.0008 per API call</p>

              <ul className="mt-6 space-y-3 text-sm opacity-90 text-left">
                <li>✔ Priority processing</li>
                <li>✔ No expiration</li>
                <li>✔ Priority support</li>
              </ul>

              <button className="mt-8 w-full py-3 rounded-xl bg-white text-black font-semibold hover:bg-gray-200 transition">
                Buy Credits
              </button>
            </div>

            {/* Scale */}
            <div className="relative bg-white/70 backdrop-blur-xl p-10 rounded-3xl border border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
              <h4 className="font-semibold text-lg text-gray-800">
                Scale Pack
              </h4>

              <div className="mt-6">
                <span className="text-5xl font-bold text-gray-900">$149</span>
              </div>

              <p className="text-gray-600 mt-3">250,000 Credits</p>
              <p className="text-sm text-gray-500 mt-1">
                Best for high-traffic apps
              </p>

              <ul className="mt-6 space-y-3 text-sm text-gray-600 text-left">
                <li>✔ Highest savings</li>
                <li>✔ No expiration</li>
                <li>✔ Dedicated support</li>
              </ul>

              <button className="mt-8 w-full py-3 rounded-xl bg-black text-white font-medium hover:opacity-90 transition">
                Buy Credits
              </button>
            </div>
          </div>
        </div>
      </section>
      {/* <section id="pricing" className="bg-gray-50 py-24">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h3 className="text-3xl font-bold">Simple Credit-Based Pricing</h3>
          <p className="text-gray-600 mt-4">
            1 Credit = 1 API Call. Buy credits and use anytime.
          </p>

          <div className="mt-14 grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-3xl shadow-sm border">
              <h4 className="font-semibold text-lg">Starter Pack</h4>
              <p className="text-4xl font-bold mt-4">$10</p>
              <p className="text-sm text-gray-600 mt-2">10,000 Credits</p>
              <p className="text-xs text-gray-500 mt-1">$0.001 per API call</p>
              <button className="mt-6 w-full px-5 py-2 bg-black text-white rounded-xl text-sm hover:opacity-90">
                Buy Credits
              </button>
            </div>

            <div className="bg-black text-white p-8 rounded-3xl shadow-lg">
              <h4 className="font-semibold text-lg">Growth Pack</h4>
              <p className="text-4xl font-bold mt-4">$49</p>
              <p className="text-sm mt-2">60,000 Credits</p>
              <p className="text-xs mt-1 opacity-80">$0.0008 per API call</p>
              <button className="mt-6 w-full px-5 py-2 bg-white text-black rounded-xl text-sm hover:opacity-90">
                Buy Credits
              </button>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border">
              <h4 className="font-semibold text-lg">Scale Pack</h4>
              <p className="text-4xl font-bold mt-4">$149</p>
              <p className="text-sm text-gray-600 mt-2">250,000 Credits</p>
              <p className="text-xs text-gray-500 mt-1">
                Best for high traffic apps
              </p>
              <button className="mt-6 w-full px-5 py-2 bg-black text-white rounded-xl text-sm hover:opacity-90">
                Buy Credits
              </button>
            </div>
          </div>
        </div>
      </section> */}

      {/* Footer */}
      <footer className="bg-linear-to-b from-white to-gray-50 border-t border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-20">
          {/* Top Section */}
          <div className="grid md:grid-cols-4 gap-12 text-sm">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center font-semibold text-xs">
                  SG
                </div>
                <h3 className="font-semibold text-gray-900 text-base">
                  SafeGuard AI
                </h3>
              </div>
              <p className="mt-4 text-gray-600 leading-relaxed">
                Enterprise-grade AI moderation API for text and images. Built
                for developers who care about safety and scale.
              </p>
            </div>

            {/* Product */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Product</h4>
              <ul className="space-y-3 text-gray-600">
                <li>
                  <a href="#features" className="hover:text-black transition">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-black transition">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#docs" className="hover:text-black transition">
                    API Docs
                  </a>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Company</h4>
              <ul className="space-y-3 text-gray-600">
                <li>
                  <a href="#" className="hover:text-black transition">
                    About
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-black transition">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-black transition">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Legal</h4>
              <ul className="space-y-3 text-gray-600">
                <li>
                  <a href="#" className="hover:text-black transition">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-black transition">
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Divider */}
          <div className="mt-16 border-t border-gray-200 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500">
            <p>© 2026 SafeGuard AI. All rights reserved.</p>
            <p className="mt-4 md:mt-0">
              Built with security & scalability in mind.
            </p>
          </div>
        </div>
      </footer>
      {/* <footer className="border-t py-10">
        <div className="max-w-6xl mx-auto px-6 text-center text-sm text-gray-500">
          © 2026 SafeGuard AI. All rights reserved.
        </div>
      </footer> */}
    </div>
  );
}
