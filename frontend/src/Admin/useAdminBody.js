import { useEffect } from "react";

// Marks <body> while an admin page is open, so storefront-only body styles
// (such as the padding for the fixed navbar) can be switched off.
export default function useAdminBody() {
  useEffect(() => {
    document.body.classList.add("gad-admin-body");
    return () => document.body.classList.remove("gad-admin-body");
  }, []);
}
