import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, X } from "lucide-react";

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="md:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[300px] sm:w-[400px]">
        <div className="flex flex-col space-y-4 mt-8">
          <Link 
            to="/properties" 
            className="text-lg font-medium text-gray-700 hover:text-gray-900"
            onClick={() => setIsOpen(false)}
          >
            Browse Listings
          </Link>
          <Link 
            to="/agents" 
            className="text-lg font-medium text-gray-700 hover:text-gray-900"
            onClick={() => setIsOpen(false)}
          >
            For Agents
          </Link>
          <div className="border-t pt-4 space-y-3">
            <Link to="/auth" onClick={() => setIsOpen(false)}>
              <Button variant="outline" className="w-full">
                Login
              </Button>
            </Link>
            <Link to="/auth" onClick={() => setIsOpen(false)}>
              <Button variant="outline" className="w-full">
                Sign Up
              </Button>
            </Link>
            <Link to="/list-property" onClick={() => setIsOpen(false)}>
              <Button className="w-full bg-rose-500 hover:bg-rose-600">
                List Your Property
              </Button>
            </Link>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}