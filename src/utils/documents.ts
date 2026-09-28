import {DocumentItem, PropertyKind, TransactionType} from '../types/property';
import {generateId} from './id';

/**
 * Default document checklist. Copro documents only apply to apartments
 * (assumes a house is not in a syndicate); the achat-only fiscal docs
 * are skipped for location since a tenant never sees a taxe foncière bill.
 */
export function buildDocumentChecklist(
  kind: PropertyKind,
  transaction: TransactionType,
): DocumentItem[] {
  const docs: Omit<DocumentItem, 'id'>[] = [];

  if (kind === 'appartement') {
    docs.push(
      {category: 'copro', label: "3 derniers PV d'assemblée générale", status: 'manquant'},
      {category: 'copro', label: 'Diagnostic technique global (DTG)', status: 'manquant'},
    );
  }

  if (transaction === 'achat') {
    docs.push({category: 'fiscal', label: 'Taxe foncière', status: 'manquant'});
  } else {
    docs.push({category: 'fiscal', label: 'Dernières quittances de loyer', status: 'manquant'});
  }

  docs.push(
    {category: 'energie', label: 'DPE', status: 'manquant'},
    {category: 'energie', label: 'Factures de chauffage (12 mois)', status: 'manquant'},
    {category: 'energie', label: "Factures d'eau (12 mois)", status: 'manquant'},
  );

  return docs.map(d => ({...d, id: generateId('doc')}));
}
