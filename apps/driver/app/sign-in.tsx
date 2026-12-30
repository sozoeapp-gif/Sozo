import { MobileSignIn } from "../../MobileSignIn";
import { supabase } from "../client";
import Home from "../HomePreview";
import { DriverSetup } from "../DriverSetup";
// Expose only the RPC method to React. The Firebase-backed auth proxy rejects inspection.
const mobileApi = supabase ? { rpc: supabase.rpc.bind(supabase) } : null;
export default function SignIn() {
  return (
    <MobileSignIn
      role="driver"
      client={mobileApi}
      Home={Home}
      DriverSetup={DriverSetup}
    />
  );
}
