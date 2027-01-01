import { MobileSignIn } from "../../MobileSignIn";
import { supabase } from "../client";
import Home from "../HomePreview";
import { DriverSetup } from "../DriverSetup";
import { DriverDetails } from "../DriverDetails";
import { DriverDocuments } from "../DriverDocuments";

function DriverAccount({
  page,
  approved,
  back,
}: {
  page: "vehicle" | "documents";
  approved: boolean;
  back: () => void;
}) {
  return page === "vehicle" ? (
    <DriverDetails page="D03" back={back} approved={approved} />
  ) : (
    <DriverDocuments back={back} />
  );
}
// Expose only the RPC method to React. The Firebase-backed auth proxy rejects inspection.
const mobileApi = supabase ? { rpc: supabase.rpc.bind(supabase) } : null;
export default function SignIn() {
  return (
    <MobileSignIn
      role="driver"
      client={mobileApi}
      Home={Home}
      DriverSetup={DriverSetup}
      DriverAccount={DriverAccount}
    />
  );
}
