import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Where "← Ravi Corrie" points: Encore's page on the author's portfolio.
 * Override at build time with VITE_PORTFOLIO_URL.
 */
const PORTFOLIO_URL: string =
  import.meta.env.VITE_PORTFOLIO_URL || 'https://ravicorrie.com/projects/encore';

interface PortfolioLinkProps {
  className?: string;
  testId?: string;
}

/** Small "back to the portfolio" link. Opens in the same tab on purpose. */
const PortfolioLink = ({ className, testId = 'portfolio-link' }: PortfolioLinkProps) => (
  <a
    href={PORTFOLIO_URL}
    data-testid={testId}
    title="Back to Encore's project page"
    className={cn(
      'inline-flex items-center gap-1.5 text-sm font-medium text-white/70 hover:text-white transition-colors',
      className,
    )}
  >
    <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
    Ravi Corrie
  </a>
);

export default PortfolioLink;
