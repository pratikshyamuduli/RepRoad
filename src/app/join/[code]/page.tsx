import { JoinCrew } from "./join-crew";

export default async function JoinPage({ params }: PageProps<"/join/[code]">) {
  return <JoinCrew code={(await params).code} />;
}
