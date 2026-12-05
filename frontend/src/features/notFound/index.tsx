import { PageLayout, PageHeader, PageContent } from '@/components/PageLayout';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <PageLayout header={<PageHeader>404 - Page Not Found</PageHeader>}>
      <PageContent>
        <div className="flex flex-col items-center justify-center flex-1 min-h-[60dvh] space-y-5 font-mono">
          <div className="space-y-2 text-center border border-border/80 bg-background rounded-none px-8 py-6 max-w-md w-full">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              ERR_NOT_FOUND
            </p>
            <h2 className="text-lg font-black tracking-tight uppercase text-foreground">
              Oops! Something&apos;s missing.
            </h2>
            <p className="text-xs text-muted-foreground">
              The page you&apos;re looking for doesn&apos;t exist or has been
              moved.
            </p>
            <div className="pt-3">
              <Button
                onClick={() => navigate(-1)}
                variant="outline"
                className="h-8 px-4 rounded-none shadow-none border-foreground font-mono text-[10.5px] font-bold uppercase tracking-wider cursor-pointer"
              >
                Go Back
              </Button>
            </div>
          </div>
        </div>
      </PageContent>
    </PageLayout>
  );
};

export default NotFoundPage;
