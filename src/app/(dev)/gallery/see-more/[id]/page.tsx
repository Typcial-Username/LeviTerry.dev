export default async function BoardsInfo({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <div>Boards Info Page for ID: {decodeURIComponent(id)}</div>;
}
