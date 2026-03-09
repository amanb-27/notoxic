import { useEffect, useState } from "react";
import { API_URL } from "../config";

type CreditPlan = {
  _id: string;
  title: string;
  description: string;
  credits: number;
  price: number;
  originalPrice?: number;
  currency: string;
  paymentLink: string;
  isPopular: boolean;
};

export default function BuyCreditsPage() {
  const [plans, setPlans] = useState<CreditPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await fetch(`${API_URL}/credits/plans`);
        const data = await res.json();
        setPlans(data.data);
      } catch (error) {
        console.error("Failed to fetch plans", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        Loading plans...
      </div>
    );
  }

  return (
    <section className="min-h-screen py-24 bg-linear-to-b from-white via-gray-50 to-white px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900">
            Choose Your Credit Plan
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Simple, transparent pricing. Instant activation.
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid md:grid-cols-3 gap-10">
          {plans.map((plan) => (
            <div
              key={plan._id}
              className={`relative rounded-3xl p-10 transition-all duration-300 border ${
                plan.isPopular
                  ? "bg-black text-white shadow-2xl scale-105 border-black"
                  : "bg-white border-gray-200 shadow-lg hover:shadow-2xl hover:-translate-y-2"
              }`}
            >
              {/* Popular Badge */}
              {plan.isPopular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-white text-black text-xs font-semibold px-4 py-1 rounded-full shadow">
                    MOST POPULAR
                  </span>
                </div>
              )}

              <h3
                className={`text-xl font-semibold ${
                  plan.isPopular ? "text-white" : "text-gray-900"
                }`}
              >
                {plan.title}
              </h3>

              <p
                className={`mt-3 text-sm ${
                  plan.isPopular ? "opacity-80" : "text-gray-600"
                }`}
              >
                {plan.description}
              </p>

              <div className="mt-8">
                <span className="text-4xl font-bold">${plan.price}</span>

                {plan.originalPrice && (
                  <span
                    className={`ml-3 line-through text-sm ${
                      plan.isPopular ? "opacity-60" : "text-gray-500"
                    }`}
                  >
                    {plan.currency} {plan.originalPrice}
                  </span>
                )}
              </div>

              <p
                className={`mt-3 text-sm ${
                  plan.isPopular ? "opacity-80" : "text-gray-600"
                }`}
              >
                {plan.credits.toLocaleString()} Credits
              </p>

              <a
                href={plan.paymentLink}
                className={`mt-10 block text-center py-3 rounded-2xl font-semibold transition ${
                  plan.isPopular
                    ? "bg-white text-black hover:bg-gray-200"
                    : "bg-black text-white hover:opacity-90"
                }`}
              >
                Buy Now
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

{
  // export default function BuyCreditsPage() {
  //   return (
  //     <section className="min-h-screen bg-linear-to-b from-white via-gray-50 to-white py-24">
  //       <div className="max-w-6xl mx-auto px-6">
  //         {/* Page Header */}
  //         <div className="text-center mb-16">
  //           <h1 className="text-4xl font-bold tracking-tight text-gray-900">
  //             Buy Credits
  //           </h1>
  //           <p className="mt-4 text-lg text-gray-600">
  //             Simple, transparent pricing. No subscriptions.
  //           </p>
  //         </div>
  //         <div className="grid lg:grid-cols-2 gap-16">
  //           {/* Left: Plan Selection */}
  //           <div className="space-y-6">
  //             {/* Starter */}
  //             <div className="border border-gray-200 rounded-2xl p-6 hover:border-black transition cursor-pointer">
  //               <div className="flex justify-between items-center">
  //                 <div>
  //                   <h3 className="font-semibold text-lg">Starter Pack</h3>
  //                   <p className="text-sm text-gray-600 mt-1">10,000 Credits</p>
  //                 </div>
  //                 <span className="text-2xl font-bold">$10</span>
  //               </div>
  //             </div>
  //             {/* Growth (Highlighted) */}
  //             <div className="border-2 border-black rounded-2xl p-6 bg-white shadow-lg cursor-pointer">
  //               <div className="flex justify-between items-center">
  //                 <div>
  //                   <h3 className="font-semibold text-lg">Growth Pack</h3>
  //                   <p className="text-sm text-gray-600 mt-1">60,000 Credits</p>
  //                 </div>
  //                 <span className="text-2xl font-bold">$49</span>
  //               </div>
  //               <div className="mt-3 text-xs text-black font-medium">
  //                 Most Popular
  //               </div>
  //             </div>
  //             {/* Scale */}
  //             <div className="border border-gray-200 rounded-2xl p-6 hover:border-black transition cursor-pointer">
  //               <div className="flex justify-between items-center">
  //                 <div>
  //                   <h3 className="font-semibold text-lg">Scale Pack</h3>
  //                   <p className="text-sm text-gray-600 mt-1">250,000 Credits</p>
  //                 </div>
  //                 <span className="text-2xl font-bold">$149</span>
  //               </div>
  //             </div>
  //           </div>
  //           {/* Right: Checkout Summary */}
  //           <div className="bg-white rounded-3xl p-10 shadow-xl border border-gray-200">
  //             <h3 className="text-xl font-semibold text-gray-900">
  //               Order Summary
  //             </h3>
  //             <div className="mt-6 space-y-4 text-sm text-gray-600">
  //               <div className="flex justify-between">
  //                 <span>Growth Pack</span>
  //                 <span>$49.00</span>
  //               </div>
  //               <div className="flex justify-between">
  //                 <span>Credits</span>
  //                 <span>60,000</span>
  //               </div>
  //               <div className="border-t pt-4 flex justify-between font-semibold text-gray-900">
  //                 <span>Total</span>
  //                 <span>$49.00</span>
  //               </div>
  //             </div>
  //             <button className="mt-8 w-full py-4 bg-black text-white rounded-2xl font-semibold shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
  //               Proceed to Secure Checkout
  //             </button>
  //             <p className="mt-4 text-xs text-gray-500 text-center">
  //               Secure payment powered by Stripe • Instant credit activation
  //             </p>
  //           </div>
  //         </div>
  //       </div>
  //     </section>
  //   );
  // }
}
