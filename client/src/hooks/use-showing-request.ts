import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { ShowingRequestFormData } from '@/types/showing-request';

export function useShowingRequest() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [selectedProperty, setSelectedProperty] = useState<any>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);

  const handleShowingRequest = (property: any) => {
    // If not logged in, redirect to auth
    if (!user) {
      const currentUrl = window.location.pathname;
      const redirectUrl = `/auth?redirect=${encodeURIComponent(currentUrl)}&property=${property.id}`;
      navigate(redirectUrl);
      return;
    }

    // If user is not a client, show appropriate message
    if (user.role !== 'client') {
      if (user.role === 'agent') {
        toast({
          title: "Can't request showing",
          description: "As an agent, you can manage your own properties from your dashboard.",
          variant: "destructive",
        });
      } else if (user.role === 'admin') {
        toast({
          title: "Admin access",
          description: "Contact the agent directly for property inquiries.",
          variant: "destructive",
        });
      }
      return;
    }

    // If user is a client, open the showing request modal
    setSelectedProperty(property);
    setShowRequestModal(true);
  };

  const handleSubmitRequest = (data: ShowingRequestFormData) => {
    console.log('Showing request submitted:', { property: selectedProperty, ...data });
    
    toast({
      title: "Showing request sent!",
      description: `Your ${data.type === 'pay-per-showing' ? 'pay-per-showing' : 'commitment'} request has been sent to the agent.`,
    });

    // Close modal
    setShowRequestModal(false);
    setSelectedProperty(null);
  };

  const closeModal = () => {
    setShowRequestModal(false);
    setSelectedProperty(null);
  };

  return {
    selectedProperty,
    showRequestModal,
    handleShowingRequest,
    handleSubmitRequest,
    closeModal,
  };
}