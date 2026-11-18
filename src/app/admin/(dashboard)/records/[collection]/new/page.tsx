'use client';

import { notFound, useParams } from 'next/navigation';
import { RecordEditor } from '@/components/admin/cms/RecordEditor';
import { collectionMeta } from '@/components/admin/cms/records-shared';

export default function NewRecordPage() {
  const params = useParams<{ collection: string }>();
  const collection = Array.isArray(params.collection) ? params.collection[0] : params.collection;
  if (!collectionMeta(collection)) notFound();
  return <RecordEditor key={`${collection}:new`} collection={collection} />;
}
