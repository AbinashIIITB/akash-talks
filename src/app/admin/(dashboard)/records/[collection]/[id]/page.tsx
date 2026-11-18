'use client';

import { notFound, useParams } from 'next/navigation';
import { RecordEditor } from '@/components/admin/cms/RecordEditor';
import { collectionMeta, safeDecode } from '@/components/admin/cms/records-shared';

export default function RecordEditorPage() {
  const params = useParams<{ collection: string; id: string }>();
  const collection = Array.isArray(params.collection) ? params.collection[0] : params.collection;
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  if (!collectionMeta(collection)) notFound();
  const id = safeDecode(rawId);
  return <RecordEditor key={`${collection}:${id}`} collection={collection} recordId={id} />;
}
