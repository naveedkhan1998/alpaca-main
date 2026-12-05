import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Mail, Phone, MapPin, Send, Loader2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import {
  PageLayout,
  PageHeader,
  PageSubHeader,
  PageContent,
} from '@/components/PageLayout';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<null | 'success' | 'error'>(
    null
  );
  // Honeypot + timing
  const [hp, setHp] = useState('');
  const [formRenderedAt] = useState(() => Date.now());

  interface FormData {
    name: string;
    email: string;
    message: string;
  }

  interface ChangeEvent {
    target: {
      name: string;
      value: string;
    };
  }

  const handleChange = (e: ChangeEvent) => {
    const { name, value } = e.target;
    setFormData((prev: FormData) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      // Honeypot check: if hidden field filled or submitted too fast, reject
      const elapsed = Date.now() - formRenderedAt;
      if (hp.trim() !== '' || elapsed < 2000) {
        await new Promise(resolve => setTimeout(resolve, 600));
        setSubmitStatus('success'); // Pretend success to avoid tipping off bots
        setIsSubmitting(false);
        setFormData({ name: '', email: '', message: '' });
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 2000));
      setSubmitStatus('success');
      setFormData({ name: '', email: '', message: '' });
    } catch {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const ContactItem = ({
    icon: Icon,
    text,
    href,
  }: {
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    text: string;
    href?: string;
  }) => (
    <div className="flex items-center gap-3 py-3 text-[11px] font-mono">
      <div className="flex items-center justify-center w-7 h-7 rounded-none border border-border/80 bg-background shrink-0">
        <Icon className="w-3.5 h-3.5 text-muted-foreground" />
      </div>
      {href ? (
        <a
          href={href}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          {text}
        </a>
      ) : (
        <span className="text-muted-foreground">{text}</span>
      )}
    </div>
  );

  return (
    <PageLayout
      header={<PageHeader>Contact</PageHeader>}
      subheader={
        <PageSubHeader>Drop a message and I'll respond shortly.</PageSubHeader>
      }
    >
      <PageContent>
        <div className="space-y-4">
          <div className="grid gap-px md:grid-cols-2 bg-border/80 border border-border/80">
            <div className="bg-background rounded-none flex flex-col">
              <div className="flex flex-col border-b border-border/80 px-4 py-3">
                <h3 className="text-[10px] font-mono font-bold uppercase tracking-wider text-foreground">
                  Contact Information
                </h3>
                <p className="text-[10px] font-mono text-muted-foreground mt-0.5">
                  You can also reach me through these channels:
                </p>
              </div>
              <div className="px-4 divide-y divide-border/80">
                <ContactItem icon={Mail} text="Email available on request" />
                <ContactItem icon={Phone} text="Phone available upon request" />
                <ContactItem
                  icon={MapPin}
                  text="Remote or hybrid — Canada & worldwide"
                />
              </div>
            </div>

            <div className="bg-background rounded-none flex flex-col">
              <div className="flex flex-col border-b border-border/80 px-4 py-3">
                <h3 className="text-[10px] font-mono font-bold uppercase tracking-wider text-foreground">
                  Send a Message
                </h3>
                <p className="text-[10px] font-mono text-muted-foreground mt-0.5">
                  Fill out this form to contact me directly.
                </p>
              </div>
              <form onSubmit={handleSubmit} className="p-4 space-y-3">
                {/* Honeypot field: leave blank */}
                <div aria-hidden="true" className="hidden">
                  <label htmlFor="company">Company (leave blank)</label>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    autoComplete="off"
                    tabIndex={-1}
                    value={hp}
                    onChange={e => setHp(e.target.value)}
                    className="hidden"
                  />
                </div>
                <div className="space-y-1">
                  <Label
                    htmlFor="name"
                    className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Name
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    required
                    className="h-8 rounded-none shadow-none border border-border/80 bg-background focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-foreground font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label
                    htmlFor="email"
                    className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Email
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                    className="h-8 rounded-none shadow-none border border-border/80 bg-background focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-foreground font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label
                    htmlFor="message"
                    className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Message
                  </Label>
                  <Textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Type your message here..."
                    required
                    className="min-h-[100px] rounded-none shadow-none border border-border/80 bg-background focus-visible:ring-0 focus-visible:ring-offset-0 focus:border-foreground font-mono text-xs md:text-xs"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full h-8 rounded-none font-mono font-bold uppercase tracking-wider text-[10.5px] bg-foreground text-background hover:bg-foreground/90 shadow-none cursor-pointer"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5 mr-1.5" />
                      Send Message
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>

          {submitStatus && (
            <div
              role="alert"
              className={cn(
                'px-4 py-3 border bg-background font-mono text-[11px] uppercase tracking-wider rounded-none animate-in fade-in-0 slide-in-from-bottom-5',
                submitStatus === 'success'
                  ? 'border-emerald-600/40 dark:border-emerald-400/40 text-emerald-600 dark:text-emerald-400'
                  : 'border-rose-600/40 dark:border-rose-400/40 text-rose-600 dark:text-rose-400'
              )}
            >
              {submitStatus === 'success'
                ? "Message sent successfully! I'll get back to you soon."
                : 'Failed to send message. Please try again later.'}
            </div>
          )}
        </div>
      </PageContent>
    </PageLayout>
  );
};

export default ContactPage;
