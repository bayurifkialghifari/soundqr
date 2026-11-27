import rawTemplates from '~~/shared/notification-templates.json'
import type { CustomRule, NotificationInput } from '../types'

export interface NotificationTemplate {
  id: string
  label: string
  packages: string[]
  triggers: string[]
  excludes: string[]
  senderPatterns: string[]
  amountPattern?: string
  kind?: string
}

export const TEMPLATE_VERSION = rawTemplates.version
export const TEMPLATES: NotificationTemplate[] = rawTemplates.templates as NotificationTemplate[]

export function getTemplate(id: string | null | undefined): NotificationTemplate | null {
  if (!id) return null
  return TEMPLATES.find((template) => template.id === id) ?? null
}

export function getGenericTemplate(): NotificationTemplate {
  return TEMPLATES.find((template) => template.id === 'generic') ?? TEMPLATES[0]!
}

export function findTemplateForPackage(packageName: string): NotificationTemplate | null {
  return TEMPLATES.find((template) => template.packages.includes(packageName)) ?? null
}

export function resolveTemplate(input: NotificationInput): NotificationTemplate {
  const base =
    getTemplate(input.templateId) ??
    findTemplateForPackage(input.package) ??
    getGenericTemplate()

  if (!input.custom) return base

  return mergeCustomRule(base, input.custom)
}

export function mergeCustomRule(
  base: NotificationTemplate,
  custom: CustomRule
): NotificationTemplate {
  const triggers = custom.triggers.filter(Boolean)
  const excludes = [...new Set([...base.excludes, ...custom.excludes.filter(Boolean)])]
  const senderPatterns = custom.senderPatterns.filter(Boolean)

  return {
    ...base,
    triggers: triggers.length > 0 ? triggers : base.triggers,
    excludes,
    senderPatterns: senderPatterns.length > 0 ? senderPatterns : base.senderPatterns,
    amountPattern: custom.amountPattern?.trim() || undefined,
  }
}

export function templateToCustomRule(template: NotificationTemplate): CustomRule {
  return {
    triggers: [...template.triggers],
    excludes: [...template.excludes],
    senderPatterns: [...template.senderPatterns],
    amountPattern: template.amountPattern ?? '',
  }
}
