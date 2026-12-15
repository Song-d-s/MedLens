// @vitest-environment jsdom
import React from "react";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockOnIdTokenChanged, mockSignInAnonymously, mockLoadProfileFromFirestore } = vi.hoisted(() => ({
  mockOnIdTokenChanged: vi.fn(),
  mockSignInAnonymously: vi.fn(),
  mockLoadProfileFromFirestore: vi.fn(),
}));

vi.mock("firebase/auth", () => ({
  onIdTokenChanged: mockOnIdTokenChanged,
  signInWithPopup: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  signInAnonymously: mockSignInAnonymously,
  signOut: vi.fn(),
  updateProfile: vi.fn(),
}));

vi.mock("@/lib/firebase", () => ({
  auth: { currentUser: null },
  googleProvider: {},
  isFirebaseConfigured: true,
}));

vi.mock("@/lib/firebaseSync", () => ({
  loadProfileFromFirestore: mockLoadProfileFromFirestore,
}));

import { AuthProvider, useAuth } from "@/context/AuthContext";

function AuthProbe() {
  const { user, loading, signInAsGuest } = useAuth();
  if (loading || !user) {
    return (
      <div>
        <span>Verifying session...</span>
        <button type="button" onClick={() => void signInAsGuest()}>
          Guest Sign In
        </button>
      </div>
    );
  }
  return <div data-testid="authenticated">{user.displayName || user.email}</div>;
}

describe("AuthContext Firestore resilience", () => {
  beforeEach(() => {
    localStorage.clear();
    mockOnIdTokenChanged.mockReset();
    mockSignInAnonymously.mockReset();
    mockLoadProfileFromFirestore.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("clears loading immediately even when Firestore profile sync hangs", async () => {
    // Never-resolving Firestore sync simulates aborted/stalled Listen channel in production
    mockLoadProfileFromFirestore.mockImplementation(() => new Promise(() => {}));

    let authCallback: ((user: unknown) => void) | undefined;
    mockOnIdTokenChanged.mockImplementation((_auth: unknown, cb: (user: unknown) => void) => {
      authCallback = cb;
      return () => {};
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    expect(screen.getByText("Verifying session...")).toBeInTheDocument();

    await act(async () => {
      authCallback?.({
        uid: "uid_demo_123",
        email: "demo@medlens.health",
        displayName: "Demo User",
        photoURL: null,
        isAnonymous: false,
        getIdToken: vi.fn().mockResolvedValue("jwt_token_123"),
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId("authenticated")).toHaveTextContent("Demo User");
    });

    expect(localStorage.getItem("medlens_auth_token")).toBe("jwt_token_123");
    expect(localStorage.getItem("medlens_session_id")).toBe("uid_demo_123");
    expect(mockLoadProfileFromFirestore).toHaveBeenCalledWith("uid_demo_123");
  });

  it("supports isolated guest demo login via signInAnonymously", async () => {
    mockLoadProfileFromFirestore.mockResolvedValue(null);
    mockSignInAnonymously.mockResolvedValue({});

    let authCallback: ((user: unknown) => void) | undefined;
    mockOnIdTokenChanged.mockImplementation((_auth: unknown, cb: (user: unknown) => void) => {
      authCallback = cb;
      cb(null);
      return () => {};
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await act(async () => {
      screen.getByRole("button", { name: "Guest Sign In" }).click();
    });
    expect(mockSignInAnonymously).toHaveBeenCalledTimes(1);

    await act(async () => {
      authCallback?.({
        uid: "anon_uid_999",
        email: null,
        displayName: null,
        photoURL: null,
        isAnonymous: true,
        getIdToken: vi.fn().mockResolvedValue("anon_jwt_999"),
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId("authenticated")).toHaveTextContent("Guest Reviewer");
    });
    expect(localStorage.getItem("medlens_session_id")).toBe("anon_uid_999");
  });
});
