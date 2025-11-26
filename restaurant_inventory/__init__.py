"""Restaurant inventory CLI grouped by ingredient families."""

from .cli import main as run_cli
from .service import RestaurantInventory

__all__ = ["run_cli", "RestaurantInventory"]
