export function categoryLabel(category: string) {
  const labels: Record<string, string> = {
    PASTOR: 'Pastor',
    MEMBER: 'Membro',
    VISITOR: 'Visitante',
    DEACON: 'Diácono',
    CONGREGANT: 'Congregado',
  };

  return labels[category.toUpperCase()] ?? category;
}

export function statusLabel(status: string) {
  const labels: Record<string, string> = {
    ACTIVE: 'Ativo',
    INACTIVE: 'Inativo',
  };

  return labels[status.toUpperCase()] ?? status;
}

export function groupTypeLabel(type: string) {
  const labels: Record<string, string> = {
    MINISTRY: 'Ministério',
    CELL: 'Célula',
    DEPARTMENT: 'Departamento',
    EBD_CLASS: 'Classe EBD',
  };

  return labels[type.toUpperCase()] ?? type;
}
