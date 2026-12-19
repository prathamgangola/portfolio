import { lazy } from 'react'

/**
 * Prototype registry. Keys match `prototype` in data/profile.js and the folder
 * names under src/projects/. Each is code-split, so the main bundle never pays
 * for Radix/shadcn until a visitor opens a demo.
 */
export const prototypes = {
  'cybersecurity-platform': lazy(() => import('./cybersecurity-platform')),
  'lending': lazy(() => import('./lending')), // credit scoring + COE 2.0 (wraps the two folders below)
  'coe-loan-scoring': lazy(() => import('./coe-loan-scoring')),
  'onboarding-portal': lazy(() => import('./onboarding-portal')),
  'credit-scoring': lazy(() => import('./credit-scoring')),
  'copy-data': lazy(() => import('./copy-data')),
}
