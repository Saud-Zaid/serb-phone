import { createFileRoute, useParams } from "@tanstack/react-router";
import { SerbPhoneExperience } from "@/components/iphone/PhoneExperience";

/** One phone for every phone URL, so moving between them keeps the phone state. */
export const Route = createFileRoute("/_phone")({ component: PhoneLayout });

function PhoneLayout() {
  const { server, channel } = useParams({ strict: false });
  return (
    <SerbPhoneExperience
      {...(server && channel ? { discordDestination: { server, channel } } : {})}
    />
  );
}
