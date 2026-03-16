import { useState, useEffect } from "react";
import FingerprintJS from "@fingerprintjs/fingerprintjs";

export function useFingerprint(): string | null {
  const [fingerprint, setFingerprint] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    FingerprintJS.load()
      .then((fp) => fp.get())
      .then((result) => {
        if (isMounted) {
          setFingerprint(result.visitorId);
        }
      })
      .catch((error) => {
        console.error("Erreur lors de la récupération de l'empreinte :", error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return fingerprint;
}
