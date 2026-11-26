import {useState} from "react";
import {useSearchParams} from "react-router-dom";
import {authClient} from "../../lib/authClient";

const callbackErrors = new Map([
  ["signup_disabled", "This Google account is new to FormBot. Sign up to continue."],
  ["account_not_linked", "An account already uses this email. Sign in with your password."],
  ["access_denied", "Google sign-in was canceled. You can try again."],
]);

export function useGoogleAuth({signUp = false} = {}) {
  const [searchParams] = useSearchParams();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const callbackError = searchParams.get("error");
  const failureMessage = "Could not continue with Google. Please try again.";

  async function continueWithGoogle() {
    setIsPending(true);
    setError("");
    try {
      const {error: signInError} = await authClient.signIn.social({
        provider: "google",
        requestSignUp: signUp,
        callbackURL: new URL(signUp ? "/folder/main" : "/", window.location.origin).href,
        errorCallbackURL: new URL(signUp ? "/register" : "/login", window.location.origin).href,
      });
      if (!signInError) return;
      setError(signInError.code === "PROVIDER_NOT_FOUND" ? "Google sign-in is currently unavailable." : failureMessage);
    } catch {
      setError(failureMessage);
    }
    setIsPending(false);
  }

  return {
    continueWithGoogle,
    isPending,
    error: error || (callbackError && (callbackErrors.get(callbackError) || failureMessage)),
  };
}
