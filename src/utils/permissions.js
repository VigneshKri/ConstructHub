// RBAC Permission Matrix
export const ROLES = {
  PRODUCT_OWNER: 'product_owner',
  SITE_SUPERVISOR: 'site_supervisor',
  CONTRACTOR: 'contractor',
  FIELD_INSPECTOR: 'field_inspector',
}

export const PERMISSIONS = {
  view_dashboard: [ROLES.PRODUCT_OWNER, ROLES.SITE_SUPERVISOR, ROLES.CONTRACTOR, ROLES.FIELD_INSPECTOR],
  manage_budgets: [ROLES.PRODUCT_OWNER, ROLES.SITE_SUPERVISOR],
  manage_assets: [ROLES.PRODUCT_OWNER, ROLES.SITE_SUPERVISOR, ROLES.CONTRACTOR, ROLES.FIELD_INSPECTOR],
  manage_projects: [ROLES.PRODUCT_OWNER, ROLES.SITE_SUPERVISOR, ROLES.CONTRACTOR],
  manage_risks: [ROLES.PRODUCT_OWNER, ROLES.SITE_SUPERVISOR, ROLES.FIELD_INSPECTOR],
  manage_compliance: [ROLES.PRODUCT_OWNER, ROLES.SITE_SUPERVISOR, ROLES.FIELD_INSPECTOR],
  ai_analytics: [ROLES.PRODUCT_OWNER],
  view_metrics: [ROLES.PRODUCT_OWNER],
  view_roadmap: [ROLES.PRODUCT_OWNER],
  manage_goals: [ROLES.PRODUCT_OWNER],
  manage_features: [ROLES.PRODUCT_OWNER],
  view_survey: [ROLES.PRODUCT_OWNER],
  view_changelog: [ROLES.PRODUCT_OWNER, ROLES.SITE_SUPERVISOR],
  manage_changelog: [ROLES.PRODUCT_OWNER],
  manage_nps: [ROLES.PRODUCT_OWNER],
  view_gantt: [ROLES.PRODUCT_OWNER, ROLES.SITE_SUPERVISOR, ROLES.CONTRACTOR],
  view_stakeholders: [ROLES.PRODUCT_OWNER],
  view_retention: [ROLES.PRODUCT_OWNER],
  generate_prd: [ROLES.PRODUCT_OWNER],
}

export const ROLE_LABELS = {
  [ROLES.PRODUCT_OWNER]: 'Product Owner',
  [ROLES.SITE_SUPERVISOR]: 'Site Supervisor',
  [ROLES.CONTRACTOR]: 'Contractor',
  [ROLES.FIELD_INSPECTOR]: 'Field Inspector',
}

export const ROLE_COLORS = {
  [ROLES.PRODUCT_OWNER]: 'purple',
  [ROLES.SITE_SUPERVISOR]: 'blue',
  [ROLES.CONTRACTOR]: 'green',
  [ROLES.FIELD_INSPECTOR]: 'yellow',
}
