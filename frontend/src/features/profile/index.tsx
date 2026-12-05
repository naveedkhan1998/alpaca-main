import {
  PageLayout,
  PageHeader,
  PageSubHeader,
  PageContent,
} from '@/components/PageLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useAppSelector } from 'src/app/hooks';
import { getLoggedInUser } from '../auth/authSlice';

const ProfilePage = () => {
  const user = useAppSelector(getLoggedInUser);

  return (
    <PageLayout
      header={<PageHeader>Profile</PageHeader>}
      subheader={
        <PageSubHeader>
          Manage your account settings and preferences
        </PageSubHeader>
      }
    >
      <PageContent>
        <Tabs defaultValue="profile" className="w-full space-y-4">
          <TabsList className="w-full justify-start h-8 gap-6 rounded-none border-b border-border/80 bg-background p-0 font-mono">
            <TabsTrigger
              value="profile"
              className="h-full px-0 rounded-none border-b-2 border-transparent text-[10.5px] font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground data-[state=active]:border-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:font-bold cursor-pointer"
            >
              Profile
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="h-full px-0 rounded-none border-b-2 border-transparent text-[10.5px] font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground data-[state=active]:border-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:font-bold cursor-pointer"
            >
              Settings
            </TabsTrigger>
            <TabsTrigger
              value="notifications"
              className="h-full px-0 rounded-none border-b-2 border-transparent text-[10.5px] font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground data-[state=active]:border-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:font-bold cursor-pointer"
            >
              Notifications
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="mt-0">
            <div className="border border-border/80 bg-background rounded-none">
              <div className="flex flex-col border-b border-border/80 px-4 py-2.5">
                <h3 className="text-[10px] font-mono font-bold uppercase tracking-wider text-foreground">
                  Profile Information
                </h3>
              </div>
              <div className="p-4 space-y-4">
                <div className="flex flex-col items-center gap-4 sm:flex-row">
                  <Avatar className="w-12 h-12 rounded-none border border-border/80 bg-background shrink-0">
                    <AvatarImage src={user?.avatar} className="rounded-none" />
                    <AvatarFallback className="rounded-none bg-background font-mono text-sm font-bold text-foreground">
                      {user?.name
                        ?.split(' ')
                        .map((n: string) => n[0])
                        .join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-1 text-center sm:text-left">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-foreground">
                      {user?.name}
                    </h3>
                    <p className="text-[11px] text-muted-foreground font-mono">
                      {user?.email}
                    </p>
                    <span
                      className={`inline-block rounded-none text-[10px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 border ${
                        user?.is_admin
                          ? 'border-cyan-600/40 dark:border-cyan-400/40 text-cyan-600 dark:text-cyan-400 bg-background'
                          : 'border-border/80 bg-background text-muted-foreground'
                      }`}
                    >
                      {user?.is_admin ? 'Admin' : 'User'}
                    </span>
                  </div>
                </div>

                <div className="grid gap-3 pt-4 border-t border-border/80">
                  <div className="grid gap-1.5">
                    <Label
                      htmlFor="name"
                      className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground"
                    >
                      Full Name
                    </Label>
                    <Input
                      id="name"
                      defaultValue={user?.name}
                      className="h-8 rounded-none shadow-none border border-border/80 bg-background focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-foreground font-mono text-xs"
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label
                      htmlFor="email"
                      className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground"
                    >
                      Email
                    </Label>
                    <Input
                      id="email"
                      defaultValue={user?.email}
                      className="h-8 rounded-none shadow-none border border-border/80 bg-background focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-foreground font-mono text-xs"
                    />
                  </div>
                  <div className="pt-1">
                    <Button className="h-8 rounded-none font-mono font-bold uppercase tracking-wider text-[10.5px] bg-foreground text-background hover:bg-foreground/90 px-4 w-full sm:w-auto shadow-none cursor-pointer">
                      Save Changes
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="mt-0">
            <div className="border border-border/80 bg-background rounded-none">
              <div className="flex flex-col border-b border-border/80 px-4 py-2.5">
                <h3 className="text-[10px] font-mono font-bold uppercase tracking-wider text-foreground">
                  Account Settings
                </h3>
              </div>
              <div className="divide-y divide-border/80 px-4">
                <div className="flex items-center justify-between py-3">
                  <div className="space-y-0.5">
                    <Label className="text-[11px] font-mono font-bold uppercase tracking-wider text-foreground">
                      Two-Factor Authentication
                    </Label>
                    <p className="text-[10px] font-mono text-muted-foreground">
                      Add an extra layer of security
                    </p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between py-3">
                  <div className="space-y-0.5">
                    <Label className="text-[11px] font-mono font-bold uppercase tracking-wider text-foreground">
                      Email Notifications
                    </Label>
                    <p className="text-[10px] font-mono text-muted-foreground">
                      Receive email updates about your account
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="notifications" className="mt-0">
            <div className="border border-border/80 bg-background rounded-none">
              <div className="flex flex-col border-b border-border/80 px-4 py-2.5">
                <h3 className="text-[10px] font-mono font-bold uppercase tracking-wider text-foreground">
                  Notification Preferences
                </h3>
              </div>
              <div className="divide-y divide-border/80 px-4">
                <div className="flex items-center justify-between py-3">
                  <div className="space-y-0.5">
                    <Label className="text-[11px] font-mono font-bold uppercase tracking-wider text-foreground">
                      Price Alerts
                    </Label>
                    <p className="text-[10px] font-mono text-muted-foreground">
                      Get notified when prices change significantly
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between py-3">
                  <div className="space-y-0.5">
                    <Label className="text-[11px] font-mono font-bold uppercase tracking-wider text-foreground">
                      Trading Updates
                    </Label>
                    <p className="text-[10px] font-mono text-muted-foreground">
                      Receive updates about your trading activity
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </PageContent>
    </PageLayout>
  );
};

export default ProfilePage;
