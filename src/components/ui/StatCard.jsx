import { Card, CardContent } from './Card';

export function StatCard({ title, value, subtitle, icon: Icon, trend, className = '' }) {
  return (
    <Card className={className}>
      <CardContent className="pt-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-muted-foreground">
              {title}
            </p>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-foreground">
              {value}
            </p>
            {(subtitle || trend) && (
              <div className="mt-1.5 flex items-center gap-2 text-xs">
                {trend && (
                  <span
                    className={`font-medium ${
                      trend.positive ? 'text-success' : 'text-danger'
                    }`}
                  >
                    {trend.label}
                  </span>
                )}
                {subtitle && (
                  <span className="truncate text-muted-foreground">{subtitle}</span>
                )}
              </div>
            )}
          </div>
          {Icon && (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary ring-1 ring-primary/15">
              <Icon className="h-5 w-5" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
