import { lazy } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const CreditScoring = lazy(() => import('../credit-scoring'))
const CoeLoanScoring = lazy(() => import('../coe-loan-scoring'))

/** Prototype: Credit scoring and COE 2.0 loan processing (Newgen), one lab with a tab per demo. */
export default function Lending() {
  return (
    <Tabs defaultValue="credit" className="gap-6">
      <TabsList className="h-auto w-full flex-wrap justify-start">
        <TabsTrigger value="credit">Credit scoring</TabsTrigger>
        <TabsTrigger value="coe">COE 2.0 · straight-through</TabsTrigger>
      </TabsList>
      <TabsContent value="credit"><CreditScoring /></TabsContent>
      <TabsContent value="coe"><CoeLoanScoring /></TabsContent>
    </Tabs>
  )
}
