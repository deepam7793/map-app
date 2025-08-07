// src/components/ProtectedRoute.tsx
import { useEffect, type JSX } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";

type Props = {
  children: JSX.Element;
};

function ProtectedRoute({ children }: Props) {
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (!user) {
        navigate("/");
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  return children;
}

export default ProtectedRoute;
