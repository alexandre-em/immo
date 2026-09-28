import {
  DocumentCategory,
  DocumentItem,
  PropertyKind,
  TransactionType,
} from '../types/property';
import { generateId } from './id';

/**
 * Default document checklist. Condo documents only apply to apartments
 * (assumes a house is not in a syndicate); the buy-only tax docs
 * are skipped for rent since a tenant never sees a taxe foncière bill.
 */
export function buildDocumentChecklist(
  kind: PropertyKind,
  transaction: TransactionType,
): DocumentItem[] {
  const docs: Omit<DocumentItem, 'id'>[] = [];

  if (kind === 'apartment') {
    docs.push(
      {
        category: 'condo',
        label: "3 derniers PV d'assemblée générale",
        status: 'missing',
      },
      {
        category: 'condo',
        label: 'Diagnostic technique global (DTG)',
        status: 'missing',
      },
    );
  }

  if (transaction === 'buy') {
    docs.push({ category: 'tax', label: 'Taxe foncière', status: 'missing' });
  } else {
    docs.push({
      category: 'tax',
      label: 'Dernières quittances de loyer',
      status: 'missing',
    });
  }

  docs.push(
    { category: 'energy', label: 'DPE', status: 'missing' },
    {
      category: 'energy',
      label: 'Factures de chauffage (12 mois)',
      status: 'missing',
    },
    {
      category: 'energy',
      label: "Factures d'eau (12 mois)",
      status: 'missing',
    },
  );

  return docs.map(d => ({ ...d, id: generateId('doc') }));
}

export function groupDocumentsByCategory(
  documents: DocumentItem[],
): Record<DocumentCategory, DocumentItem[]> {
  return documents.reduce<Record<DocumentCategory, DocumentItem[]>>(
    (acc, doc) => {
      acc[doc.category] = acc[doc.category]
        ? [...acc[doc.category], doc]
        : [doc];
      return acc;
    },
    {} as Record<DocumentCategory, DocumentItem[]>,
  );
}
