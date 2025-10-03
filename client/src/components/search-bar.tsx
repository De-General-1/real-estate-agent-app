import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, MapPin, Calendar as CalendarIcon, Filter } from "lucide-react";

export default function SearchBar() {
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [priceRange, setPriceRange] = useState("");

  return (
    <div className="bg-white rounded-2xl md:rounded-full shadow-lg p-2 max-w-4xl mx-auto">
      {/* Desktop Layout */}
      <div className="hidden md:flex items-center">
        <div className="flex-1 px-4 py-3 border-r border-gray-200">
          <div className="flex items-center">
            <MapPin className="w-4 h-4 text-gray-400 mr-2" />
            <Input
              placeholder="Where are you looking?"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="border-0 p-0 text-sm font-medium text-gray-900 placeholder:text-gray-500 focus-visible:ring-0 focus:outline-none shadow-none bg-transparent focus:border-0 focus:ring-0 focus:shadow-none"
            />
          </div>
        </div>
        
        <div className="flex-1 px-4 py-3 border-r border-gray-200">
          <div className="flex items-center">
            <CalendarIcon className="w-4 h-4 text-gray-400 mr-2" />
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border-0 p-0 text-sm font-medium text-gray-900 focus-visible:ring-0 focus:outline-none shadow-none bg-transparent focus:border-0 focus:ring-0 focus:shadow-none"
              placeholder="When?"
            />
          </div>
        </div>
        
        <div className="flex-1 px-4 py-3 border-r border-gray-200">
          <Select value={priceRange} onValueChange={setPriceRange}>
            <SelectTrigger className="border-0 p-0 h-auto font-normal focus:ring-0 focus:outline-none shadow-none bg-transparent focus:border-0 focus:shadow-none text-gray-900">
              <div className="flex items-center">
                <Filter className="w-4 h-4 text-gray-400 mr-2" />
                <SelectValue placeholder="Price range" className="text-sm font-medium text-gray-900" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0-500k">$0 - $500K</SelectItem>
              <SelectItem value="500k-1m">$500K - $1M</SelectItem>
              <SelectItem value="1m-2m">$1M - $2M</SelectItem>
              <SelectItem value="2m+">$2M+</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <Button className="rounded-full w-12 h-12 p-0 ml-2 bg-rose-500 hover:bg-rose-600">
          <Search className="w-5 h-5" />
        </Button>
      </div>

      {/* Mobile Layout */}
      <div className="md:hidden space-y-4 p-4">
        <div className="flex items-center border-b border-gray-200 pb-4">
          <MapPin className="w-4 h-4 text-gray-400 mr-2" />
          <Input
            placeholder="Where are you looking?"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="border-0 p-0 text-sm font-medium text-gray-900 placeholder:text-gray-500 focus-visible:ring-0 focus:outline-none shadow-none bg-transparent focus:border-0 focus:ring-0 focus:shadow-none"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center">
            <CalendarIcon className="w-4 h-4 text-gray-400 mr-2" />
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border-0 p-0 text-sm font-medium text-gray-900 focus-visible:ring-0 focus:outline-none shadow-none bg-transparent focus:border-0 focus:ring-0 focus:shadow-none"
            />
          </div>
          
          <Select value={priceRange} onValueChange={setPriceRange}>
            <SelectTrigger className="border-0 p-0 h-auto font-normal focus:ring-0 focus:outline-none shadow-none bg-transparent focus:border-0 focus:shadow-none text-gray-900">
              <div className="flex items-center">
                <Filter className="w-4 h-4 text-gray-400 mr-2" />
                <SelectValue placeholder="Price" className="text-sm font-medium text-gray-900" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0-500k">$0 - $500K</SelectItem>
              <SelectItem value="500k-1m">$500K - $1M</SelectItem>
              <SelectItem value="1m-2m">$1M - $2M</SelectItem>
              <SelectItem value="2m+">$2M+</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <Button className="w-full bg-rose-500 hover:bg-rose-600 text-white rounded-xl">
          <Search className="w-5 h-5 mr-2" />
          Search Properties
        </Button>
      </div>
    </div>
  );
}