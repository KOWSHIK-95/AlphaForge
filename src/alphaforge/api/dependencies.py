"""FastAPI dependency providers."""

from functools import lru_cache

from alphaforge.data.engine import MarketDataEngine
from alphaforge.data.providers import YFinanceProvider


@lru_cache(maxsize=None)
def _shared_market_data_engine() -> MarketDataEngine:
    """Build and cache one MarketDataEngine per worker process.

    ``lru_cache`` with ``maxsize=None`` ensures the expensive provider
    instantiation happens once; subsequent calls in the same process return
    the cached singleton.  The engine and its underlying ``YFinanceProvider``
    are stateless with respect to individual requests, so sharing is safe.
    """
    return MarketDataEngine(YFinanceProvider())


def get_market_data_engine() -> MarketDataEngine:
    """Return the process-level shared market-data engine (FastAPI dependency)."""
    return _shared_market_data_engine()
