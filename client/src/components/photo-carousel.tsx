import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";

interface PhotoCarouselProps {
  images: string[];
}

export default function PhotoCarousel({ images }: PhotoCarouselProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      {/* Desktop Grid Layout */}
      <div className="hidden md:block relative h-96 mb-8">
        <div className="grid grid-cols-4 gap-2 h-full">
          <div 
            className="col-span-2 relative cursor-pointer group overflow-hidden rounded-l-xl"
            onClick={() => { setSelectedImage(0); setShowModal(true); }}
          >
            <img 
              src={images[0]} 
              alt="Property" 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300" />
          </div>
          
          <div className="grid grid-rows-2 gap-2">
            {images.slice(1, 3).map((image, index) => (
              <div 
                key={index}
                className="relative cursor-pointer group overflow-hidden"
                onClick={() => { setSelectedImage(index + 1); setShowModal(true); }}
              >
                <img 
                  src={image} 
                  alt="Property" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300" />
              </div>
            ))}
          </div>
          
          <div className="grid grid-rows-2 gap-2">
            {images.slice(3, 5).map((image, index) => (
              <div 
                key={index}
                className={`relative cursor-pointer group overflow-hidden ${index === 1 ? 'rounded-r-xl' : ''}`}
                onClick={() => { setSelectedImage(index + 3); setShowModal(true); }}
              >
                <img 
                  src={image} 
                  alt="Property" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300" />
                {index === 1 && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <Button variant="secondary" size="sm">
                      <Expand className="w-4 h-4 mr-2" />
                      View all photos
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Carousel */}
      <div className="md:hidden relative h-64 mb-6">
        <div className="relative overflow-hidden rounded-xl h-full">
          <img 
            src={images[selectedImage]} 
            alt="Property" 
            className="w-full h-full object-cover"
          />
          
          <Button 
            variant="ghost" 
            size="sm"
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white"
            onClick={() => setSelectedImage(selectedImage > 0 ? selectedImage - 1 : images.length - 1)}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          
          <Button 
            variant="ghost" 
            size="sm"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white"
            onClick={() => setSelectedImage(selectedImage < images.length - 1 ? selectedImage + 1 : 0)}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
          
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
            {images.map((_, index) => (
              <button
                key={index}
                className={`w-2 h-2 rounded-full ${
                  index === selectedImage ? 'bg-white' : 'bg-white/50'
                }`}
                onClick={() => setSelectedImage(index)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Full Screen Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-4xl w-full h-[80vh] p-0">
          <div className="relative h-full">
            <img 
              src={images[selectedImage]} 
              alt="Property" 
              className="w-full h-full object-contain"
            />
            
            <Button 
              variant="ghost" 
              size="sm"
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white"
              onClick={() => setSelectedImage(selectedImage > 0 ? selectedImage - 1 : images.length - 1)}
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            
            <Button 
              variant="ghost" 
              size="sm"
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white"
              onClick={() => setSelectedImage(selectedImage < images.length - 1 ? selectedImage + 1 : 0)}
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
            
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white bg-black/50 px-3 py-1 rounded-full text-sm">
              {selectedImage + 1} / {images.length}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}