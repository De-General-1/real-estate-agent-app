import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useFavorites } from '@/hooks/use-smart-features';
import { useAuth } from '@/hooks/use-auth';
import { PropertyWithAgent } from '@/types';
import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

interface FavoritesButtonProps {
  property: PropertyWithAgent;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export default function FavoritesButton({ 
  property, 
  className,
  size = 'md',
  showText = false 
}: FavoritesButtonProps) {
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isAnimating, setIsAnimating] = useState(false);
  
  const favorited = isFavorite(property.id);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save properties to your favorites.",
        action: (
          <Button 
            size="sm" 
            onClick={() => navigate('/auth')}
            className="bg-rose-500 hover:bg-rose-600"
          >
            Sign In
          </Button>
        ),
      });
      return;
    }
    
    setIsAnimating(true);
    toggleFavorite(property);
    
    setTimeout(() => setIsAnimating(false), 300);
  };

  const sizeClasses = {
    sm: 'h-8 w-8 p-0',
    md: 'h-10 w-10 p-0',
    lg: 'h-12 w-12 p-0'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <Button
      variant={favorited ? 'default' : 'outline'}
      onClick={handleToggle}
      className={cn(
        showText ? 'px-4 py-2 h-auto' : sizeClasses[size],
        favorited 
          ? 'bg-rose-500 hover:bg-rose-600 text-white border-rose-500' 
          : 'bg-white/90 hover:bg-white border-gray-200 text-gray-600 hover:text-rose-500',
        !user && 'opacity-75',
        'transition-all duration-200 backdrop-blur-sm',
        isAnimating && 'scale-110',
        className
      )}
      title={!user ? 'Sign in to save favorites' : favorited ? 'Remove from favorites' : 'Add to favorites'}
    >
      <Heart 
        className={cn(
          iconSizes[size],
          favorited ? 'fill-current' : '',
          'transition-all duration-200'
        )} 
      />
      {showText && (
        <span className="ml-2 text-sm font-medium">
          {favorited ? 'Saved' : 'Save'}
        </span>
      )}
    </Button>
  );}
