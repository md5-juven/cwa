import { useEffect, useMemo, useState, type ComponentType } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Label,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Plus,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useTap } from '@/hooks/useTap'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { usePrefersHover } from '@/hooks/usePrefersHover'
import { cn } from '@/lib/utils'
import { readCaptainsCache, writeCaptainsCache } from '@/services/cache'
import { getCaptainsData } from '@/services/sheetApi'
import type { CaptainSheetRow } from '@/types/captain'

const INTERESTED = 'Interested'
const NOT_INTERESTED = 'Not interested'

/** Fixed chart heights; skeletons must match to avoid CLS */
const PIE_CHART_HEIGHT = 220
const BAR_CHART_HEIGHT = 240

const interestChartConfig = {
  interested: {
    label: 'Interested',
    color: 'var(--chart-2)',
  },
  notInterested: {
    label: 'Not interested',
    color: 'var(--chart-5)',
  },
} satisfies ChartConfig

const submissionsChartConfig = {
  count: {
    label: 'Submissions',
    color: 'var(--chart-1)',
  },
} satisfies ChartConfig

function parseDate(isoOrEmpty: string | undefined): string | null {
  if (!isoOrEmpty?.trim()) return null
  const d = new Date(isoOrEmpty.trim())
  if (Number.isNaN(d.getTime())) return null
  return d.toISOString().slice(0, 10)
}

function formatShortDate(isoDate: string) {
  const d = new Date(`${isoDate}T12:00:00`)
  if (Number.isNaN(d.getTime())) return isoDate
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function groupByDate(rows: CaptainSheetRow[]): { date: string; count: number }[] {
  const byDate: Record<string, number> = {}
  for (const r of rows) {
    const date = parseDate(r['Submitted At'])
    if (date) byDate[date] = (byDate[date] || 0) + 1
  }
  return Object.entries(byDate)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

function pct(part: number, total: number) {
  if (!total) return '0%'
  return `${Math.round((part / total) * 100)}%`
}

export default function HomePage() {
  const navigate = useNavigate()
  const prefersHover = usePrefersHover()
  const cached = readCaptainsCache()
  const [rows, setRows] = useState<CaptainSheetRow[]>(cached?.rows ?? [])
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>(
    cached?.rows ? 'ok' : 'loading'
  )
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const addCaptainTap = useTap(() => navigate('/form'))
  const refreshTap = useTap(() => {
    void load(true)
  })

  const load = async (background = false) => {
    if (background) setRefreshing(true)
    else if (!readCaptainsCache()?.rows?.length) setStatus('loading')

    const result = await getCaptainsData()
    if (result.ok && result.rows) {
      setRows(result.rows)
      writeCaptainsCache(result.rows)
      setStatus('ok')
      setError('')
    } else if (!readCaptainsCache()?.rows?.length && rows.length === 0) {
      setStatus('error')
      setError(result.error || 'Failed to load data')
    }
    setRefreshing(false)
  }

  useEffect(() => {
    void load(Boolean(cached?.rows?.length))
  }, [])

  const { interested, notInterested, total, pieData, byDate, interestRate } =
    useMemo(() => {
      const interestedCount = rows.filter(
        (r) => (r.Interest || '').trim() === INTERESTED
      ).length
      const notInterestedCount = rows.filter(
        (r) => (r.Interest || '').trim() === NOT_INTERESTED
      ).length
      return {
        interested: interestedCount,
        notInterested: notInterestedCount,
        total: rows.length,
        interestRate: pct(interestedCount, rows.length),
        pieData: [
          {
            key: 'interested',
            name: INTERESTED,
            value: interestedCount,
            fill: 'var(--color-interested)',
          },
          {
            key: 'notInterested',
            name: NOT_INTERESTED,
            value: notInterestedCount,
            fill: 'var(--color-notInterested)',
          },
        ].filter((d) => d.value > 0),
        byDate: groupByDate(rows),
      }
    }, [rows])

  return (
    <div className="page-shell">
      <header className="mb-5 flex flex-col gap-4">
        <div className="min-w-0">
          <h1 className="text-[1.5rem] font-semibold leading-tight sm:text-[1.65rem]">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Live captain pipeline from your sheet
          </p>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="shrink-0"
            disabled={refreshing}
            aria-label="Refresh data"
            {...refreshTap}
          >
            {refreshing ? <Spinner /> : <RefreshCw />}
          </Button>
          <Button
            type="button"
            className="min-w-0 flex-1"
            size="lg"
            {...addCaptainTap}
          >
            <Plus data-icon="inline-start" />
            Add captain
          </Button>
        </div>
      </header>

      {status === 'error' ? (
        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-destructive">Could not load data</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => load(false)}>
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {status !== 'error' ? (
        <div
          className="flex min-w-0 flex-col gap-4"
          aria-busy={status === 'loading' || undefined}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {status === 'loading' ? (
              <>
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
              </>
            ) : (
              <>
                <StatCard
                  label="Total captains"
                  value={total}
                  hint="All submissions"
                  icon={Users}
                />
                <StatCard
                  label="Interested"
                  value={interested}
                  hint={`${interestRate} conversion`}
                  icon={ThumbsUp}
                  tone="positive"
                />
                <StatCard
                  label="Not interested"
                  value={notInterested}
                  hint={pct(notInterested, total) + ' of total'}
                  icon={ThumbsDown}
                  tone="muted"
                />
              </>
            )}
          </div>

          <Card className="min-w-0 overflow-hidden">
            <CardHeader className="pb-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <CardTitle className="font-display text-base">Interest split</CardTitle>
                  <CardDescription>
                    How captains responded during intake
                  </CardDescription>
                </div>
                {status !== 'loading' && total > 0 ? (
                  <Badge variant="secondary" className="shrink-0">
                    {interestRate} yes
                  </Badge>
                ) : null}
              </div>
            </CardHeader>
            <CardContent className="min-w-0 pt-4">
              {status === 'loading' ? (
                <PieChartSkeleton />
              ) : pieData.length === 0 ? (
                <EmptyChart
                  message="No interest data yet. Add a captain to start tracking."
                  height={PIE_CHART_HEIGHT}
                />
              ) : (
                <ChartContainer
                  config={interestChartConfig}
                  className="mx-auto aspect-square w-full max-w-[260px]"
                  style={{ height: PIE_CHART_HEIGHT }}
                >
                  <PieChart>
                    {prefersHover ? (
                      <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent hideLabel nameKey="key" />}
                      />
                    ) : null}
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="key"
                      innerRadius={58}
                      outerRadius={84}
                      strokeWidth={3}
                      paddingAngle={pieData.length > 1 ? 3 : 0}
                      activeShape={prefersHover ? undefined : false}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.key} fill={entry.fill} stroke="var(--card)" />
                      ))}
                      <Label
                        content={({ viewBox }) => {
                          if (!viewBox || !('cx' in viewBox) || !('cy' in viewBox)) {
                            return null
                          }
                          return (
                            <text
                              x={viewBox.cx}
                              y={viewBox.cy}
                              textAnchor="middle"
                              dominantBaseline="middle"
                            >
                              <tspan
                                x={viewBox.cx}
                                y={(viewBox.cy || 0) - 6}
                                className="fill-foreground font-display text-2xl font-semibold"
                              >
                                {interestRate}
                              </tspan>
                              <tspan
                                x={viewBox.cx}
                                y={(viewBox.cy || 0) + 16}
                                className="fill-muted-foreground text-[11px]"
                              >
                                interested
                              </tspan>
                            </text>
                          )
                        }}
                      />
                    </Pie>
                    <ChartLegend
                      content={<ChartLegendContent nameKey="key" />}
                      className="-translate-y-1 flex-wrap gap-2 pt-2"
                    />
                  </PieChart>
                </ChartContainer>
              )}
            </CardContent>
          </Card>

          <Card className="min-w-0 overflow-hidden">
            <CardHeader className="pb-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <CardTitle className="font-display text-base">
                    Submissions by day
                  </CardTitle>
                  <CardDescription>Daily intake volume from the field</CardDescription>
                </div>
                {status !== 'loading' && byDate.length > 0 ? (
                  <Badge variant="outline" className="shrink-0 tabular-nums">
                    {byDate.reduce((sum, d) => sum + d.count, 0)} logged
                  </Badge>
                ) : null}
              </div>
            </CardHeader>
            <CardContent className="min-w-0 pt-4">
              {status === 'loading' ? (
                <BarChartSkeleton />
              ) : byDate.length === 0 ? (
                <EmptyChart
                  message="Dates show once submissions include Submitted At."
                  height={BAR_CHART_HEIGHT}
                />
              ) : (
                <ChartContainer
                  config={submissionsChartConfig}
                  className="w-full"
                  style={{ height: BAR_CHART_HEIGHT }}
                >
                  <BarChart
                    accessibilityLayer
                    data={byDate}
                    margin={{ left: 0, right: 8, top: 8, bottom: 0 }}
                  >
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={10}
                      minTickGap={24}
                      tickFormatter={formatShortDate}
                    />
                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      width={28}
                      tickMargin={6}
                    />
                    {prefersHover ? (
                      <ChartTooltip
                        cursor={{ fill: 'var(--muted)', opacity: 0.35 }}
                        content={
                          <ChartTooltipContent
                            labelFormatter={(value) =>
                              typeof value === 'string'
                                ? formatShortDate(value)
                                : String(value)
                            }
                          />
                        }
                      />
                    ) : null}
                    <Bar
                      dataKey="count"
                      fill="var(--color-count)"
                      radius={[8, 8, 4, 4]}
                      maxBarSize={42}
                      activeBar={prefersHover ? undefined : false}
                    />
                  </BarChart>
                </ChartContainer>
              )}
            </CardContent>
            {status !== 'loading' && byDate.length > 0 ? (
              <CardFooter className="border-t text-xs text-muted-foreground">
                Peak day:{' '}
                <span className="ml-1 font-medium text-foreground">
                  {formatShortDate(
                    [...byDate].sort((a, b) => b.count - a.count)[0]?.date || ''
                  )}
                </span>
              </CardFooter>
            ) : null}
          </Card>
        </div>
      ) : null}
    </div>
  )
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'default',
}: {
  label: string
  value: number
  hint: string
  icon: ComponentType<{ className?: string }>
  tone?: 'default' | 'positive' | 'muted'
}) {
  return (
    <Card className="min-w-0 overflow-hidden">
      <CardContent className="flex flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <span
            className={cn(
              'flex size-8 items-center justify-center rounded-lg',
              tone === 'positive' && 'bg-chart-2/15 text-chart-2',
              tone === 'muted' && 'bg-muted text-muted-foreground',
              tone === 'default' && 'bg-primary/10 text-foreground'
            )}
          >
            <Icon className="size-4" />
          </span>
        </div>
        <div>
          <p className="font-display tabular text-3xl font-semibold tracking-tight">
            {value}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function EmptyChart({
  message,
  height,
}: {
  message: string
  height: number
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 px-6 text-center"
      style={{ height }}
    >
      <p className="max-w-[16rem] text-sm text-muted-foreground">{message}</p>
    </div>
  )
}

function StatCardSkeleton() {
  return (
    <Card className="min-w-0 overflow-hidden">
      <CardContent className="flex min-h-[108px] flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-3 w-20 bg-muted" />
          <Skeleton className="size-8 shrink-0 rounded-lg bg-muted" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-14 bg-muted" />
          <Skeleton className="h-3 w-24 bg-muted" />
        </div>
      </CardContent>
    </Card>
  )
}

/** Same footprint as the rendered pie ChartContainer (220×220) */
function PieChartSkeleton() {
  return (
    <div
      className="mx-auto flex w-full max-w-[260px] flex-col items-center justify-center gap-3"
      style={{ height: PIE_CHART_HEIGHT }}
      aria-hidden="true"
      aria-label="Loading interest chart"
    >
      <div className="relative size-[148px] shrink-0">
        <Skeleton className="size-full rounded-full bg-muted" />
        <div className="absolute inset-[30%] rounded-full bg-card" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
          <Skeleton className="h-6 w-12 bg-muted" />
          <Skeleton className="h-2.5 w-14 bg-muted" />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-4">
        <div className="flex items-center gap-2">
          <Skeleton className="size-2.5 rounded-[2px] bg-muted" />
          <Skeleton className="h-2.5 w-14 bg-muted" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="size-2.5 rounded-[2px] bg-muted" />
          <Skeleton className="h-2.5 w-16 bg-muted" />
        </div>
      </div>
    </div>
  )
}

/** Same footprint as the rendered bar ChartContainer (240px tall) */
function BarChartSkeleton() {
  const heights = ['40%', '72%', '55%', '88%', '48%', '65%']
  return (
    <div
      className="flex w-full flex-col justify-end gap-3"
      style={{ height: BAR_CHART_HEIGHT }}
      aria-hidden="true"
      aria-label="Loading submissions chart"
    >
      <div className="flex min-h-0 flex-1 items-end gap-3">
        <div className="flex h-full flex-col justify-between py-1">
          <Skeleton className="h-2 w-3 bg-muted" />
          <Skeleton className="h-2 w-3 bg-muted" />
          <Skeleton className="h-2 w-3 bg-muted" />
          <Skeleton className="h-2 w-3 bg-muted" />
        </div>
        <div className="flex min-w-0 flex-1 items-end justify-between gap-2 border-b border-border/60">
          {heights.map((height, index) => (
            <Skeleton
              key={index}
              className="w-full max-w-10 rounded-t-md bg-muted"
              style={{ height }}
            />
          ))}
        </div>
      </div>
      <div className="flex shrink-0 justify-between gap-2 pl-6">
        {heights.map((_, index) => (
          <Skeleton key={index} className="h-2 w-8 bg-muted" />
        ))}
      </div>
    </div>
  )
}
