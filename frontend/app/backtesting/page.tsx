"use client";

import { useState } from "react";
import { Chart } from "@/components/Chart";
import { Card, Field, inputClass, Metric, Notice, PageIntro, Skeleton } from "@/components/Ui";
import { api, ApiError, formatMetric } from "@/lib/api";
import { parseFiniteNumber, validateDateRange, validateTickerInput } from "@/lib/validation";

export default function Backtesting() {
  const [tickers, setTickers] = useState("AAPL");
  const [benchmark, setBenchmark] = useState("");
  const [start, setStart] = useState("2024-01-01");
  const [end, setEnd] = useState(new Date().toISOString().slice(0, 10));
  const [capital, setCapital] = useState("100000");
  const [shortWindow, setShortWindow] = useState("20");
  const [longWindow, setLongWindow] = useState("50");
  const [result, setResult] = useState<Awaited<ReturnType<typeof api.backtest>> | null>(null);
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setResult(null);
    setMessage("");
    try {
      const symbols = validateTickerInput(tickers);
      validateDateRange(start, end);
      const initialCapital = parseFiniteNumber(capital, "Initial capital", 1);
      const short = parseFiniteNumber(shortWindow, "Short window", 1);
      const long = parseFiniteNumber(longWindow, "Long window", 2);
      if (!Number.isInteger(short) || !Number.isInteger(long) || short >= long) {
        throw new Error("The short window must be an integer smaller than the long window.");
      }
      const normalizedBenchmark = benchmark.trim().toUpperCase();
      if (normalizedBenchmark && !symbols.includes(normalizedBenchmark)) {
        throw new Error("The benchmark must be included in the ticker list.");
      }
      setState("loading");
      const backtestResult = await api.backtest({
        tickers: symbols,
        start,
        end,
        initial_capital: initialCapital,
        strategy: {
          type: "moving_average_crossover",
          short_window: short,
          long_window: long,
        },
        benchmark_ticker: normalizedBenchmark || null,
        transaction_cost_rate: 0,
        slippage_rate: 0,
        risk_free_rate: 0,
        periods_per_year: 252,
      });
      setResult(backtestResult);
      setState("idle");
    } catch (error) {
      setState("error");
      setMessage(
        error instanceof ApiError || error instanceof Error
          ? error.message
          : "Unable to run the backtest."
      );
    }
  }

  const metric = result?.metrics;

  return (
    <>
      <PageIntro
        eyebrow="Backtesting studio"
        title="Test a rule, not a story."
        description="Run the backend-supported moving-average crossover strategy with next-session-open execution and transparent historical outputs."
      />

      <div className="grid gap-5 xl:grid-cols-[280px_1fr]">
        <Card className="h-fit p-5">
          <form onSubmit={submit} className="space-y-4">
            <Field label="Tradable tickers">
              <input
                className={inputClass}
                value={tickers}
                onChange={(e) => setTickers(e.target.value)}
              />
            </Field>

            <Field label="Benchmark (optional)">
              <input
                className={inputClass}
                placeholder="Must be in ticker list"
                value={benchmark}
                onChange={(e) => setBenchmark(e.target.value)}
              />
            </Field>

            <Field label="Start date">
              <input
                className={inputClass}
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </Field>

            <Field label="End date (exclusive)">
              <input
                className={inputClass}
                type="date"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </Field>

            <Field label="Initial capital">
              <input
                className={inputClass}
                type="number"
                min="1"
                value={capital}
                onChange={(e) => setCapital(e.target.value)}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Short window">
                <input
                  className={inputClass}
                  type="number"
                  min="1"
                  value={shortWindow}
                  onChange={(e) => setShortWindow(e.target.value)}
                />
              </Field>
              <Field label="Long window">
                <input
                  className={inputClass}
                  type="number"
                  min="2"
                  value={longWindow}
                  onChange={(e) => setLongWindow(e.target.value)}
                />
              </Field>
            </div>

            <button
              className="w-full rounded-lg bg-signal px-4 py-2.5 text-sm font-semibold text-ink disabled:opacity-50"
              disabled={state === "loading"}
            >
              {state === "loading" ? "Running…" : "Run backtest"}
            </button>
          </form>

          {state === "error" && (
            <div className="mt-4">
              <Notice>{message}</Notice>
            </div>
          )}
        </Card>

        <div className="space-y-5">
          {state === "loading" ? (
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[...Array(4)].map((_, i) => (
                  <Card key={i} className="metric-card p-4">
                    <Skeleton className="h-3 w-24 mb-3" />
                    <Skeleton className="h-8 w-20" />
                  </Card>
                ))}
              </div>
              <Card className="p-5">
                <Skeleton className="h-5 w-32 mb-4" />
                <Skeleton className="h-72 w-full" />
              </Card>
              <div className="grid gap-5 lg:grid-cols-2">
                <Card className="p-5">
                  <Skeleton className="h-5 w-24 mb-4" />
                  <Skeleton className="h-40 w-full" />
                </Card>
                <Card className="p-5">
                  <Skeleton className="h-5 w-36 mb-4" />
                  <Skeleton className="h-40 w-full" />
                </Card>
              </div>
            </div>
          ) : result ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Metric label="Annualized return" value={formatMetric(metric?.annualized_return)} />
                <Metric label="Annualized volatility" value={formatMetric(metric?.annualized_volatility)} />
                <Metric label="Sharpe ratio" value={formatMetric(metric?.sharpe_ratio)} />
                <Metric label="Maximum drawdown" value={formatMetric(metric?.max_drawdown)} tone="negative" />
              </div>

              <Card className="p-3">
                <Chart
                  title="Equity curve"
                  data={[
                    {
                      x: result.equity.map((point) => point.date),
                      y: result.equity.map((point) => point.value),
                      type: "scatter",
                      mode: "lines",
                      name: "Strategy",
                      line: { color: "#76d6a1", width: 2 },
                    },
                    ...(result.benchmark_equity
                      ? [
                          {
                            x: result.benchmark_equity.map((point) => point.date),
                            y: result.benchmark_equity.map((point) => point.value),
                            type: "scatter" as const,
                            mode: "lines" as const,
                            name: "Benchmark",
                            line: { color: "#82909f", width: 1.5, dash: "dot" as const },
                          },
                        ]
                      : []),
                  ]}
                />
              </Card>

              <div className="grid gap-5 lg:grid-cols-2">
                <Card className="overflow-hidden">
                  <h2 className="border-b border-line px-5 py-4 font-semibold">
                    Trades{" "}
                    <span className="ml-2 text-xs font-normal text-muted">
                      {result.trades.length}
                    </span>
                  </h2>
                  <div className="max-h-72 overflow-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="text-muted">
                        <tr>
                          <th className="px-5 py-3">Date</th>
                          <th>Ticker</th>
                          <th>Side</th>
                          <th className="px-5 text-right">Quantity</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.trades.map((trade, index) => (
                          <tr className="border-t border-line/70" key={index}>
                            <td className="px-5 py-3 text-muted">{String(trade.date ?? "—")}</td>
                            <td>{String(trade.ticker ?? "—")}</td>
                            <td>{String(trade.side ?? "—")}</td>
                            <td className="px-5 text-right">{String(trade.quantity ?? "—")}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>

                <Card className="p-5">
                  <h2 className="font-semibold">Execution assumptions</h2>
                  <ul className="mt-4 space-y-3 text-sm leading-6 text-muted">
                    <li>• Signals see data through the close of each date.</li>
                    <li>• Eligible orders execute at the next available open.</li>
                    <li>• Positions are long-only and fractional shares are supported.</li>
                    <li>• The requested panel must contain complete daily bars.</li>
                  </ul>
                </Card>
              </div>
            </>
          ) : (
            <Card className="grid min-h-[420px] place-items-center p-8 text-center">
              <div>
                <h2 className="font-semibold">No backtest run yet</h2>
                <p className="mt-2 text-sm text-muted">
                  Configure a historical experiment and run it explicitly.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
