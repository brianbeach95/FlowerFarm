import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

import { onAuthStateChanged, signOut } from "firebase/auth";
import type { User } from "firebase/auth";

import { ref, onValue } from "firebase/database";
import { auth, database } from "../services/firebase";

type UserRole = "customer" | "farmer";

type UserProfile = {
  name: string;
  email: string;
  role: UserRole;
};

type AuthContextType = {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      unsubscribeProfile?.();
      unsubscribeProfile = undefined;

      setUser(currentUser);
      setProfile(null);

      if (!currentUser) {
        setLoading(false);
        return;
      }

      setLoading(true);

      unsubscribeProfile = onValue(
        ref(database, `users/${currentUser.uid}`),
        (snapshot) => {
          setProfile(
            snapshot.exists() ? (snapshot.val() as UserProfile) : null,
          );

          setLoading(false);
        },
        (error) => {
          console.error("Error retrieving user profile:", error);
          setProfile(null);
          setLoading(false);
        },
      );
    });

    return () => {
      unsubscribeProfile?.();
      unsubscribeAuth();
    };
  }, []);

  async function logout() {
    await signOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
