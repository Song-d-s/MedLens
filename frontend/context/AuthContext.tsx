"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  User,
  onIdTokenChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth, googleProvider, isFirebaseConfigured } from "@/lib/firebase";
import { loadProfileFromFirestore } from "@/lib/firebaseSync";
import {
  clearStoredGeminiApiKey,
  getClientSessionId,
  revokeAuthSession,
  rotateClientSessionId,
} from "@/lib/api";

export interface MedLensUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isAnonymous?: boolean;
}

interface AuthContextType {
  user: MedLensUser | null;
  loading: boolean;
  isFirebaseReady: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string) => Promise<void>;
  signInAsGuest: () => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isFirebaseReady: false,
  signInWithGoogle: async () => {},
  signInWithEmail: async () => {},
  signUpWithEmail: async () => {},
  signInAsGuest: async () => {},
  updateDisplayName: async () => {},
  logout: async () => {},
  getIdToken: async () => null,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MedLensUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onIdTokenChanged(auth, async (firebaseUser: User | null) => {
        try {
          if (firebaseUser) {
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName:
                firebaseUser.displayName ||
                (firebaseUser.isAnonymous
                  ? "Guest Reviewer"
                  : firebaseUser.email
                  ? firebaseUser.email.split("@")[0]
                  : "User"),
              photoURL: firebaseUser.photoURL,
              isAnonymous: firebaseUser.isAnonymous,
            });
            try {
              localStorage.setItem("medlens_session_id", firebaseUser.uid);
            } catch {
              // Ignore storage restrictions
            }

            // Sync refreshed ID token with a bounded timeout so slow networks never stall session readiness
            let tokenTimer: ReturnType<typeof setTimeout> | undefined;
            try {
              const token = await Promise.race([
                firebaseUser.getIdToken(),
                new Promise<null>((resolve) => {
                  tokenTimer = setTimeout(() => resolve(null), 3000);
                }),
              ]);
              if (token) {
                localStorage.setItem("medlens_auth_token", token);
              }
            } catch {
              // Ignore token storage errors
            } finally {
              if (tokenTimer !== undefined) clearTimeout(tokenTimer);
            }

            // Hydrate cloud health profile in the background so Firestore latency never blocks /dashboard
            void loadProfileFromFirestore(firebaseUser.uid)
              .then((cloudProfile) => {
                if (
                  cloudProfile?.medications &&
                  cloudProfile.medications.length > 0 &&
                  typeof window !== "undefined"
                ) {
                  window.dispatchEvent(
                    new CustomEvent("medlens:medications-updated", { detail: cloudProfile.medications })
                  );
                }
              })
              .catch(() => {
                // Non-blocking Firestore sync fallback
              });
          } else {
            setUser(null);
            localStorage.removeItem("medlens_auth_token");
          }
        } finally {
          setLoading(false);
        }
      });

      return () => unsubscribe();
    } else {
      // Local development fallback session if Firebase keys are not yet populated
      const timer = setTimeout(() => {
        try {
          const localUser = localStorage.getItem("medlens_local_user");
          if (localUser) {
            setUser(JSON.parse(localUser));
          }
        } catch {
          setUser(null);
        } finally {
          setLoading(false);
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, []);

  const signInWithGoogle = async () => {
    if (isFirebaseConfigured && auth && googleProvider) {
      await signInWithPopup(auth, googleProvider);
    } else {
      // Dev mode local mock user
      const mockUser: MedLensUser = {
        uid: "usr_google_dev_demo",
        email: "user@medlens.health",
        displayName: "User",
        photoURL: null,
      };
      setUser(mockUser);
      localStorage.setItem("medlens_local_user", JSON.stringify(mockUser));
      localStorage.setItem("medlens_session_id", mockUser.uid);
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    if (isFirebaseConfigured && auth) {
      await signInWithEmailAndPassword(auth, email, pass);
    } else {
      const mockUser: MedLensUser = {
        uid: `usr_${email.replace(/[^a-zA-Z0-9]/g, "_")}`,
        email,
        displayName: email.split("@")[0],
        photoURL: null,
      };
      setUser(mockUser);
      localStorage.setItem("medlens_local_user", JSON.stringify(mockUser));
      localStorage.setItem("medlens_session_id", mockUser.uid);
    }
  };

  const signUpWithEmail = async (email: string, pass: string) => {
    if (isFirebaseConfigured && auth) {
      await createUserWithEmailAndPassword(auth, email, pass);
    } else {
      await signInWithEmail(email, pass);
    }
  };

  const signInAsGuest = async () => {
    if (isFirebaseConfigured && auth) {
      await signInAnonymously(auth);
    } else {
      const guestUid = `guest_${getClientSessionId()}`;
      const mockGuest: MedLensUser = {
        uid: guestUid,
        email: null,
        displayName: "Guest Reviewer",
        photoURL: null,
        isAnonymous: true,
      };
      setUser(mockGuest);
      localStorage.setItem("medlens_local_user", JSON.stringify(mockGuest));
      localStorage.setItem("medlens_session_id", mockGuest.uid);
    }
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      if (auth.currentUser) {
        await revokeAuthSession().catch(() => false);
      }
      await signOut(auth);
    }
    setUser(null);
    localStorage.removeItem("medlens_local_user");
    localStorage.removeItem("medlens_auth_token");
    rotateClientSessionId();
    localStorage.removeItem("medlens_user_allergies");
    localStorage.removeItem("medlens_user_conditions");
    localStorage.removeItem("medlens_user_medications");
    localStorage.removeItem("medlens_user_name");
    localStorage.removeItem("medlens_user_email");
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && (key.startsWith("scanned_image_") || key === "analysis_id")) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => sessionStorage.removeItem(k));
    } catch {
      // Ignore storage restrictions
    }
    clearStoredGeminiApiKey();
  };

  const updateDisplayName = async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (isFirebaseConfigured && auth?.currentUser) {
      await updateProfile(auth.currentUser, { displayName: trimmed });
    }
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, displayName: trimmed };
      try {
        if (localStorage.getItem("medlens_local_user")) {
          localStorage.setItem("medlens_local_user", JSON.stringify(updated));
        }
      } catch {
        // Ignore storage restrictions
      }
      return updated;
    });
    try {
      localStorage.setItem("medlens_user_name", trimmed);
    } catch {
      // Ignore storage restrictions
    }
  };

  const getIdToken = async (): Promise<string | null> => {
    if (isFirebaseConfigured && auth?.currentUser) {
      return auth.currentUser.getIdToken();
    }
    return localStorage.getItem("medlens_auth_token") || getClientSessionId() || null;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isFirebaseReady: isFirebaseConfigured,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signInAsGuest,
        updateDisplayName,
        logout,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
