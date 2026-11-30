import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Plus, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { readCaptainsCache, writeCaptainsCache } from '@/services/cache'
import { getCaptainsData } from '@/services/sheetApi'
import type { CaptainSheetRow } from '@/types/captain'

const INTERESTED = 'Interested'
const NOT_INTERESTED = 'Not interested'

function parseDate(isoOrEmpty: string | undefined): string | null {
  if (!isoOrEmpty?.trim()) return null
  const d = new Date(isoOrEmpty.trim())
  if (Number.isNaN(d.getTime())) return null
  return d.toISOString().slice(0, 10)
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

export default function HomePage() {
  const cached = readCaptainsCache()
  const [rows, setRows] = useState<CaptainSheetRow[]>(cached?.rows ?? [])
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>(
    cached?.rows ? 'ok' : 'loading'
  )
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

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

  const { interested, notInterested, total, pieData, byDate } = useMemo(() => {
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
      pieData: [
        { name: INTERESTED, value: interestedCount, color: 'var(--chart-1)' },
        { name: NOT_INTERESTED, value: notInterestedCount, color: 'var(--chart-5)' },
      ].filter((d) => d.value > 0),
      byDate: groupByDate(rows),
    }
  }, [rows])

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <header className="mb-5 flex flex-col gap-4">
        <div>
          <h1 className="text-[1.65rem] font-semibold leading-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Captain responses from your sheet</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => load(true)}
            disabled={refreshing}
            aria-label="Refresh data"
          >
            {refreshing ? <Spinner /> : <RefreshCw />}
          </Button>
          <Button asChild className="flex-1" size="lg">
            <Link to="/form">
              <Plus data-icon="inline-start" />
              Add captain
            </Link>
          </Button>
        </div>
      </header>

      {status === 'loading' ? <DashboardSkeleton /> : null}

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

      {status === 'ok' ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="Total" value={total} />
            <StatCard label="Interested" value={interested} />
            <StatCard label="Not interested" value={notInterested} />
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Interest split</CardTitle>
            </CardHeader>
            <CardContent>
              {pieData.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">No responses yet</p>
              ) : (
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={48}
                        outerRadius={72}
                        paddingAngle={2}
                      >
                        {pieData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Submissions by day</CardTitle>
            </CardHeader>
            <CardContent>
              {byDate.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Dates appear after submissions include Submitted At
                </p>
              ) : (
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byDate}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} width={28} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardContent className="p-3">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-display tabular mt-1 text-2xl font-semibold tracking-tight">{value}</p>
      </CardContent>
    </Card>
  )
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-3 gap-3">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
      <Skeleton className="h-60" />
      <Skeleton className="h-60" />
    </div>
  )
}
