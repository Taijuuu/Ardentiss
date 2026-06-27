import { Nav } from "@/components/Nav";
import { DocumentView } from "@/components/document/DocumentView";

export default function DocumentPage({ params }: { params: { id: string } }) {
  return (<><Nav /><DocumentView id={params.id} /></>);
}
