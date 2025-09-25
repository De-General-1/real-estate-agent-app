import { useNavigate } from "react-router-dom";

export function useNavigation() {
  const navigate = useNavigate();

  const navigateToRole = (role: string) => {
    switch (role) {
      case "agent":
        navigate("/agent");
        break;
      case "client":
        navigate("/client");
        break;
      case "admin":
        navigate("/admin");
        break;
      default:
        navigate("/");
    }
  };

  return {
    navigate,
    navigateToRole,
  };
}