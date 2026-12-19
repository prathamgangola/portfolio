import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SampleNotice } from '../shared/ui'
import AccessControl from './AccessControl'
import DashboardBuilder from './DashboardBuilder'
import LicenseManager from './LicenseManager'

/** Prototype: Enterprise Cybersecurity Management Platform (HCLTech). */
const panels = { licenses: LicenseManager, builder: DashboardBuilder, access: AccessControl }

export default function CybersecurityPlatform({ tab }) {
  // A project page that names a tab shows just that part of the platform.
  const Panel = panels[tab]
  if (Panel) {
    return (
      <div className="grid gap-6">
        <SampleNotice />
        <Panel />
      </div>
    )
  }
  return (
    <div className="grid gap-6">
      <SampleNotice />
      <Tabs defaultValue="licenses" className="gap-6">
        <TabsList className="h-auto w-full flex-wrap justify-start">
          <TabsTrigger value="licenses">Licenses</TabsTrigger>
          <TabsTrigger value="builder">Dashboard builder</TabsTrigger>
          <TabsTrigger value="access">Access control</TabsTrigger>
        </TabsList>
        <TabsContent value="licenses"><LicenseManager /></TabsContent>
        <TabsContent value="builder"><DashboardBuilder /></TabsContent>
        <TabsContent value="access"><AccessControl /></TabsContent>
      </Tabs>
    </div>
  )
}
