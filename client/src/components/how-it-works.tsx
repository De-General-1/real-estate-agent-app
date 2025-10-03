import { Search, Calendar, Home } from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Browse",
    description: "Explore thousands of verified properties from licensed agents"
  },
  {
    icon: Calendar,
    title: "Schedule",
    description: "Book showings instantly with available agents at your convenience"
  },
  {
    icon: Home,
    title: "Visit",
    description: "Tour your dream property with professional guidance"
  }
];

export default function HowItWorks() {
  return (
    <div className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            How It Works
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Finding your perfect property is just three simple steps away
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="text-center">
              <div className="mb-8">
                <div className="w-20 h-20 bg-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <step.icon className="w-10 h-10 text-white" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                {step.title}
              </h3>
              <p className="text-gray-600">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}