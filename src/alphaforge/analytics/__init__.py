"""Analytics functions: returns, volatility, Sharpe ratio, drawdown, and portfolio tools."""

from alphaforge.analytics.drawdown import calculate_drawdown, calculate_max_drawdown
from alphaforge.analytics.portfolio import (
    PortfolioOptimizationResult,
    calculate_asset_correlation,
    calculate_cumulative_returns,
    calculate_historical_cvar,
    calculate_historical_var,
    calculate_portfolio_max_drawdown,
    calculate_portfolio_returns,
    calculate_portfolio_sharpe_ratio,
    calculate_portfolio_volatility,
    optimize_maximum_sharpe,
    optimize_minimum_volatility,
)
from alphaforge.analytics.returns import calculate_returns
from alphaforge.analytics.sharpe import calculate_sharpe_ratio
from alphaforge.analytics.volatility import calculate_volatility

__all__ = [
    "calculate_drawdown",
    "calculate_max_drawdown",
    "PortfolioOptimizationResult",
    "calculate_asset_correlation",
    "calculate_cumulative_returns",
    "calculate_historical_cvar",
    "calculate_historical_var",
    "calculate_portfolio_max_drawdown",
    "calculate_portfolio_returns",
    "calculate_portfolio_sharpe_ratio",
    "calculate_portfolio_volatility",
    "optimize_maximum_sharpe",
    "optimize_minimum_volatility",
    "calculate_returns",
    "calculate_sharpe_ratio",
    "calculate_volatility",
]
